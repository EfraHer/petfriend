import type { z } from "zod";
import { all, type Db, isUniqueViolation, one, run, transaction } from "../../shared/db/connection.ts";
import { AppError } from "../../shared/errors.ts";
import { record } from "../audit/service.ts";
import { hashToken, newActivationCode } from "../auth/password.ts";
import { type Actor, assertCan, type Role, ROLE_LABEL } from "../auth/permissions.ts";
import type { contactSchema, User } from "../auth/service.ts";

const COLUMNS = "id, name, email, phone, role";

export type ClientRow = User & { pets: number };
export type StaffRole = "reception" | "admin";
export type Contact = z.infer<typeof contactSchema>;

export function listClients(db: Db, actor: Actor, search = ""): ClientRow[] {
  assertCan(actor, "panel:view");
  return all(
    db,
    `SELECT ${COLUMNS}, (SELECT COUNT(*) FROM pets WHERE owner_id = users.id) AS pets FROM users
     WHERE role = 'client' AND (instr(lower(name), lower(?1)) OR instr(phone, ?1) OR instr(lower(email), lower(?1)))
     ORDER BY name LIMIT 100`,
    search.trim(),
  );
}

export function getClient(db: Db, actor: Actor, id: number): User {
  assertCan(actor, "panel:view");
  const user = one<User>(db, `SELECT ${COLUMNS} FROM users WHERE id = ? AND role = 'client'`, id);
  if (!user) throw new AppError("No encontramos a ese cliente.");
  return user;
}

/** Da de alta sin contraseña y devuelve el código de activación, que solo se muestra una vez. */
function createPending(db: Db, contact: Contact, role: Role): { id: number; code: string } {
  const code = newActivationCode();
  try {
    const { id } = run(
      db, "INSERT INTO users (name, email, phone, role, activation_hash) VALUES (?, ?, ?, ?, ?)",
      contact.name, contact.email, contact.phone, role, hashToken(code),
    );
    return { id, code };
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError("Ya existe una cuenta con ese correo.");
    throw error;
  }
}

export function createClient(db: Db, actor: Actor, contact: Contact) {
  assertCan(actor, "clients:create");
  return createPending(db, contact, "client");
}

export function listStaff(db: Db, actor: Actor): User[] {
  assertCan(actor, "staff:manage");
  return all(db, `SELECT ${COLUMNS} FROM users WHERE role <> 'client' ORDER BY role DESC, name`);
}

export function createStaff(db: Db, actor: Actor, contact: Contact, role: StaffRole) {
  assertCan(actor, "staff:manage");
  return transaction(db, () => {
    const created = createPending(db, contact, role);
    record(db, actor, `Agregó a ${contact.name} como ${ROLE_LABEL[role]}`);
    return created;
  });
}

export function changeStaffRole(db: Db, actor: Actor, userId: number, role: StaffRole): void {
  assertCan(actor, "staff:manage");
  transaction(db, () => {
    const user = one<User>(db, `SELECT ${COLUMNS} FROM users WHERE id = ?`, userId);
    if (!user || (user.role !== "reception" && user.role !== "admin"))
      throw new AppError("Solo se puede cambiar el rol de Recepción y Administración.");
    if (user.role === role) return;
    run(db, "UPDATE users SET role = ? WHERE id = ?", role, userId);
    record(db, actor, `Cambió el rol de ${user.name}: ${ROLE_LABEL[user.role]} → ${ROLE_LABEL[role]}`);
  });
}
