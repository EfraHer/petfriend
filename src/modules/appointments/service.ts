import { all, type Db, isUniqueViolation, one, run, transaction } from "../../shared/db/connection.ts";
import { CLINIC } from "../../shared/clinic.ts";
import { AppError } from "../../shared/errors.ts";
import { type Actor, assertCan, can } from "../auth/permissions.ts";
import { estimateCost } from "../catalog/domain.ts";
import { getService } from "../catalog/service.ts";
import { getPet } from "../pets/service.ts";
import { type Appointment, canMove, type Status, STATUS_LABEL } from "./domain.ts";
import { clinicNow, slotsForDay } from "./schedule.ts";

const SELECT = `
  SELECT a.id, a.pet_id, p.name AS pet_name, p.owner_id, u.name AS owner_name, u.phone AS owner_phone,
         s.name AS service_name, a.starts_at, a.status, a.estimated_cents
  FROM appointments a
  JOIN pets p ON p.id = a.pet_id
  JOIN users u ON u.id = p.owner_id
  JOIN services s ON s.id = a.service_id`;

export function listForOwner(db: Db, actor: Actor, ownerId = actor.id): Appointment[] {
  if (ownerId !== actor.id && !can(actor.role, "panel:view")) return [];
  return all(db, `${SELECT} WHERE p.owner_id = ? ORDER BY a.starts_at DESC`, ownerId);
}

export function listAgenda(db: Db, actor: Actor, fromDay = clinicNow().slice(0, 10)): Appointment[] {
  assertCan(actor, "panel:view");
  return all(db, `${SELECT} WHERE a.starts_at >= ? ORDER BY a.starts_at LIMIT 200`, fromDay);
}

export function freeSlots(db: Db, day: string, now = clinicNow()): string[] {
  const taken = new Set(
    all<{ starts_at: string }>(
      db, "SELECT starts_at FROM appointments WHERE status <> 'cancelled' AND starts_at LIKE ?", `${day}%`,
    ).map((row) => row.starts_at),
  );
  return slotsForDay(day, now).filter((slot) => !taken.has(slot));
}

export function book(
  db: Db,
  actor: Actor,
  input: { petId: number; serviceId: number; startsAt: string },
  now = clinicNow(),
): number {
  const pet = getPet(db, actor, input.petId);
  const service = getService(db, input.serviceId);
  if (!slotsForDay(input.startsAt.slice(0, 10), now).includes(input.startsAt))
    throw new AppError("Ese horario no está disponible. Elige otro de la lista.");
  try {
    return run(
      db,
      `INSERT INTO appointments (pet_id, service_id, starts_at, estimated_cents, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      pet.id, service.id, input.startsAt, estimateCost(service, pet.size), actor.id,
    ).id;
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError("Alguien acaba de tomar ese horario. Elige otro.");
    throw error;
  }
}

export function changeStatus(db: Db, actor: Actor, appointmentId: number, to: Status): void {
  transaction(db, () => {
    const appointment = one<Appointment>(db, `${SELECT} WHERE a.id = ?`, appointmentId);
    const isStaff = can(actor.role, "appointments:manage");
    if (!appointment || (!isStaff && appointment.owner_id !== actor.id))
      throw new AppError("No encontramos esa cita.");
    if (!isStaff && to !== "cancelled") assertCan(actor, "appointments:manage");
    if (!isStaff && appointment.status === "confirmed")
      throw new AppError(`Tu cita ya está confirmada. Para cancelarla, llama a Recepción al ${CLINIC.phone}.`);
    if (!canMove(appointment.status, to))
      throw new AppError(`La cita ya está en estado “${STATUS_LABEL[appointment.status]}” y no admite ese cambio.`);
    run(db, "UPDATE appointments SET status = ? WHERE id = ?", to, appointmentId);
  });
}
