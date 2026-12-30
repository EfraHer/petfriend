/** Carga datos de demostración. Uso: npm run db:seed (agrega "-- --reset" para empezar de cero). */
import { rmSync } from "node:fs";
import { databasePath, one, openDb, run } from "../src/shared/db/connection.ts";
import { hashPassword } from "../src/modules/auth/password.ts";
import type { Actor, Role } from "../src/modules/auth/permissions.ts";
import { addDays, clinicNow } from "../src/modules/appointments/schedule.ts";
import { book, changeStatus, freeSlots } from "../src/modules/appointments/service.ts";
import { createPet } from "../src/modules/pets/service.ts";

const DEMO_PASSWORD = "petfriend-demo";

const path = databasePath();
if (process.argv.includes("--reset"))
  for (const suffix of ["", "-wal", "-shm"]) rmSync(path + suffix, { force: true });

const db = openDb(path);

if (one(db, "SELECT 1 FROM users LIMIT 1")) {
  console.log("La base ya tiene datos. Usa `npm run db:seed -- --reset` para empezar de cero.");
} else {
  const addUser = (name: string, email: string, phone: string, role: Role): Actor => ({
    role,
    id: run(
      db, "INSERT INTO users (name, email, phone, role, password_hash) VALUES (?, ?, ?, ?, ?)",
      name, email, phone, role, hashPassword(DEMO_PASSWORD),
    ).id,
  });

  addUser("Elena Robles", "direccion@petfriend.test", "5555550101", "owner");
  addUser("Tomás Ibarra", "admin@petfriend.test", "5555550102", "admin");
  const reception = addUser("Julia Paredes", "recepcion@petfriend.test", "5555550103", "reception");
  const client = addUser("Mariana Solís", "cliente@petfriend.test", "5555550104", "client");

  const luna = createPet(db, client, client.id, {
    name: "Luna", species: "Gato", breed: "Criollo", coat: "Corto, blanco y negro",
    size: "small", weight_kg: 4.2, birth_date: "2022-04-10", notes: "Se pone nerviosa con otros animales.",
  });
  const rocco = createPet(db, client, client.id, {
    name: "Rocco", species: "Perro", breed: "Beagle", coat: "Corto, tricolor",
    size: "medium", weight_kg: 12.5, birth_date: "2020-09-02", notes: "",
  });

  let day = addDays(clinicNow().slice(0, 10), 1);
  while (freeSlots(db, day).length === 0) day = addDays(day, 1);

  const confirmed = book(db, client, { petId: luna, serviceId: 1, startsAt: `${day}T10:00` });
  changeStatus(db, reception, confirmed, "confirmed");
  book(db, client, { petId: rocco, serviceId: 4, startsAt: `${day}T11:30` });

  console.log(`Listo: datos de demostración en ${path}`);
}
db.close();
