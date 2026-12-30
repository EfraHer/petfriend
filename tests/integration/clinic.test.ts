import { beforeEach, describe, expect, it } from "vitest";
import { book, changeStatus, freeSlots, listForOwner } from "../../src/modules/appointments/service.ts";
import { listAudit } from "../../src/modules/audit/service.ts";
import type { Actor, Role } from "../../src/modules/auth/permissions.ts";
import {
  activate, authenticate, createSession, findSessionUser, register, registerSchema,
} from "../../src/modules/auth/service.ts";
import { updatePrice } from "../../src/modules/catalog/service.ts";
import type { PetInput } from "../../src/modules/pets/domain.ts";
import { createPet, getPet, updatePet } from "../../src/modules/pets/service.ts";
import { changeStaffRole, createClient, createStaff } from "../../src/modules/users/service.ts";
import { currentTermsHash } from "../../src/modules/legal/service.ts";
import { type Db, one, openDb, run } from "../../src/shared/db/connection.ts";

const NOW = "2026-03-02T08:00";
const SLOT = "2026-03-02T10:00";
const pet: PetInput = {
  name: "Luna", species: "Gato", breed: "Criollo", coat: "Corto", size: "small",
  weight_kg: 4, birth_date: "2022-04-10", notes: "",
};

let db: Db;
let client: Actor, other: Actor, reception: Actor, admin: Actor, owner: Actor;
let petId: number;

const user = (role: Role, email: string): Actor => ({
  role,
  id: run(db, "INSERT INTO users (name, email, phone, role) VALUES (?, ?, '5555550100', ?)", email, email, role).id,
});

beforeEach(() => {
  db = openDb(":memory:");
  client = user("client", "a@x.test");
  other = user("client", "b@x.test");
  reception = user("reception", "r@x.test");
  admin = user("admin", "ad@x.test");
  owner = user("owner", "o@x.test");
  petId = createPet(db, client, client.id, pet);
});

const bookLuna = (startsAt = SLOT) => book(db, client, { petId, serviceId: 1, startsAt }, NOW);

describe("bloqueo de la ficha", () => {
  it("el cliente edita mientras la cita no esté confirmada", () => {
    bookLuna();
    updatePet(db, client, petId, { ...pet, weight_kg: 5 });
    expect(getPet(db, client, petId).weight_kg).toBe(5);
  });

  it("al confirmar, cliente y recepción quedan bloqueados y se les dice a quién avisar", () => {
    changeStatus(db, reception, bookLuna(), "confirmed");
    for (const actor of [client, reception])
      expect(() => updatePet(db, actor, petId, { ...pet, weight_kg: 9 })).toThrow(/Administración/);
    expect(getPet(db, client, petId)).toMatchObject({ weight_kg: 4, locked: true });
  });

  it("sigue bloqueada después de atender la cita", () => {
    const id = bookLuna();
    changeStatus(db, reception, id, "confirmed");
    changeStatus(db, reception, id, "completed");
    expect(getPet(db, client, petId).locked).toBe(true);
  });

  it("Administración y Dirección sí corrigen, y queda registro", () => {
    changeStatus(db, reception, bookLuna(), "confirmed");
    updatePet(db, admin, petId, { ...pet, weight_kg: 6 });
    updatePet(db, owner, petId, { ...pet, weight_kg: 7 });
    expect(getPet(db, client, petId).weight_kg).toBe(7);
    expect(listAudit(db, owner)).toHaveLength(2);
    expect(() => listAudit(db, admin)).toThrow();
  });
});

describe("aislamiento entre clientes", () => {
  it("nadie ve, edita ni agenda mascotas ajenas", () => {
    expect(() => getPet(db, other, petId)).toThrow(/No encontramos/);
    expect(() => updatePet(db, other, petId, pet)).toThrow(/No encontramos/);
    expect(() => book(db, other, { petId, serviceId: 1, startsAt: SLOT }, NOW)).toThrow(/No encontramos/);
    expect(() => changeStatus(db, other, bookLuna(), "cancelled")).toThrow(/No encontramos/);
    expect(listForOwner(db, other, client.id)).toEqual([]);
  });
});

describe("citas", () => {
  it("un horario no se reserva dos veces y se libera al cancelar", () => {
    const id = bookLuna();
    expect(freeSlots(db, "2026-03-02", NOW)).not.toContain(SLOT);
    expect(() => bookLuna()).toThrow(/Alguien acaba de tomar/);
    changeStatus(db, client, id, "cancelled");
    expect(freeSlots(db, "2026-03-02", NOW)).toContain(SLOT);
    bookLuna();
  });
  it("rechaza horarios fuera de agenda", () => {
    expect(() => bookLuna("2026-03-02T10:17")).toThrow(/no está disponible/);
    expect(() => bookLuna("2026-03-08T10:00")).toThrow(/no está disponible/);
  });
  it("el cliente no confirma, ni cancela una cita ya confirmada", () => {
    const id = bookLuna();
    expect(() => changeStatus(db, client, id, "confirmed")).toThrow(/Recepción/);
    changeStatus(db, reception, id, "confirmed");
    expect(() => changeStatus(db, client, id, "cancelled")).toThrow(/Recepción/);
  });
});

describe("cuentas", () => {
  const contact = { name: "Nueva Persona", email: "nueva@x.test", phone: "5555550199" };

  it("registra, inicia sesión y caduca la sesión", () => {
    const id = register(db, { ...contact, password: "clave-segura", terms: "on" });
    expect(authenticate(db, "NUEVA@x.test", "clave-segura")).toBe(id);
    expect(() => authenticate(db, contact.email, "incorrecta")).toThrow(/no coinciden/);
    expect(() => register(db, { ...contact, password: "clave-segura", terms: "on" })).toThrow(/ya está registrado/);
    const token = createSession(db, id, 0);
    expect(findSessionUser(db, token, 1)?.role).toBe("client");
    expect(findSessionUser(db, token, 8 * 86_400_000)).toBeUndefined();
  });

  it("quien se registra por teléfono activa su cuenta una sola vez", () => {
    const { id, code } = createClient(db, reception, contact);
    expect(() => authenticate(db, contact.email, "")).toThrow();
    const input = { email: contact.email, code, password: "mi-clave-nueva", terms: "on" as const };
    expect(activate(db, input)).toBe(id);
    expect(() => activate(db, input)).toThrow(/código/);
    expect(authenticate(db, contact.email, "mi-clave-nueva")).toBe(id);
  });

  it("exige aceptar los términos y guarda cuándo y qué versión se aceptó", () => {
    const data = { ...contact, password: "clave-segura" };
    expect(registerSchema.safeParse(data).error?.issues[0]?.message).toMatch(/acepta los términos/);
    const id = register(db, { ...data, terms: "on" });
    const row = one<{ terms_accepted_at: string; terms_hash: string }>(db, "SELECT * FROM users WHERE id = ?", id);
    expect(row?.terms_accepted_at).toMatch(/^\d{4}-/);
    expect(row?.terms_hash).toBe(currentTermsHash());
  });

  it("los permisos del equipo se respetan", () => {
    expect(() => createClient(db, client, contact)).toThrow();
    expect(() => createStaff(db, admin, contact, "admin")).toThrow(/Dirección/);
    expect(() => updatePrice(db, reception, 1, 500)).toThrow(/Administración/);
    expect(() => changeStaffRole(db, owner, owner.id, "reception")).toThrow();
    changeStaffRole(db, owner, reception.id, "admin");
    updatePrice(db, admin, 1, 500);
    expect(listAudit(db, owner)).toHaveLength(2);
  });
});
