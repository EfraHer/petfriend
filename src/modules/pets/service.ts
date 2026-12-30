import { all, type Db, one, run, transaction } from "../../shared/db/connection.ts";
import { CLINIC } from "../../shared/clinic.ts";
import { AppError } from "../../shared/errors.ts";
import { record } from "../audit/service.ts";
import { type Actor, can } from "../auth/permissions.ts";
import { clinicNow } from "../appointments/schedule.ts";
import type { Pet, PetInput } from "./domain.ts";

const SELECT = `
  SELECT p.*, EXISTS (
    SELECT 1 FROM appointments a WHERE a.pet_id = p.id AND a.status IN ('confirmed','completed')
  ) AS locked FROM pets p`;

type Row = Omit<Pet, "locked"> & { locked: number };
const toPet = (row: Row): Pet => ({ ...row, locked: row.locked === 1 });

export function listPets(db: Db, actor: Actor, ownerId = actor.id): Pet[] {
  if (ownerId !== actor.id && !can(actor.role, "panel:view")) return [];
  return all<Row>(db, `${SELECT} WHERE p.owner_id = ? ORDER BY p.name`, ownerId).map(toPet);
}

/** Devuelve la mascota solo si es de quien la pide o si es personal de la clínica. */
export function getPet(db: Db, actor: Actor, petId: number): Pet {
  const row = one<Row>(db, `${SELECT} WHERE p.id = ?`, petId);
  if (!row || (row.owner_id !== actor.id && !can(actor.role, "panel:view")))
    throw new AppError("No encontramos esa mascota.");
  return toPet(row);
}

export const canEditPet = (actor: Actor, pet: Pet) => !pet.locked || can(actor.role, "pets:edit-locked");

export function lockedMessage(actor: Actor, pet: Pet): string {
  return actor.role === "client"
    ? `La veterinaria ya confirmó los datos de ${pet.name}. Para corregirlos, llama al ${CLINIC.phone} y pide el cambio a Administración.`
    : `La ficha de ${pet.name} ya está confirmada. Avisa a Administración para que haga el cambio.`;
}

function assertBirthDate(input: PetInput) {
  if (input.birth_date > clinicNow().slice(0, 10))
    throw new AppError("La fecha de nacimiento no puede estar en el futuro.");
}

export function createPet(db: Db, actor: Actor, ownerId: number, input: PetInput): number {
  if (ownerId !== actor.id && !can(actor.role, "clients:create"))
    throw new AppError("Solo puedes registrar tus propias mascotas.");
  if (!one(db, "SELECT 1 FROM users WHERE id = ? AND role = 'client'", ownerId))
    throw new AppError("No encontramos a ese cliente.");
  assertBirthDate(input);
  return run(
    db,
    `INSERT INTO pets (owner_id, name, species, breed, coat, size, weight_kg, birth_date, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ownerId, input.name, input.species, input.breed, input.coat, input.size,
    input.weight_kg, input.birth_date, input.notes,
  ).id;
}

export function updatePet(db: Db, actor: Actor, petId: number, input: PetInput): void {
  transaction(db, () => {
    const pet = getPet(db, actor, petId);
    if (!canEditPet(actor, pet)) throw new AppError(lockedMessage(actor, pet));
    assertBirthDate(input);
    run(
      db,
      `UPDATE pets SET name = ?, species = ?, breed = ?, coat = ?, size = ?, weight_kg = ?,
       birth_date = ?, notes = ? WHERE id = ?`,
      input.name, input.species, input.breed, input.coat, input.size,
      input.weight_kg, input.birth_date, input.notes, petId,
    );
    if (pet.locked) {
      const changed = (Object.keys(input) as (keyof PetInput)[])
        .filter((key) => input[key] !== pet[key])
        .map((key) => `${FIELD_LABEL[key]}: ${pet[key] || "vacío"} → ${input[key] || "vacío"}`);
      if (changed.length) record(db, actor, `Corrigió la ficha confirmada de ${pet.name}. ${changed.join("; ")}`);
    }
  });
}

const FIELD_LABEL: Record<keyof PetInput, string> = {
  name: "nombre", species: "especie", breed: "raza", coat: "pelo", size: "tamaño",
  weight_kg: "peso", birth_date: "nacimiento", notes: "notas",
};
