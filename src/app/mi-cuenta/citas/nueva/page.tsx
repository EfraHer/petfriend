import Link from "next/link";
import { BookingForm } from "@/modules/appointments/BookingForm";
import { addDays, clinicNow, MAX_DAYS_AHEAD } from "@/modules/appointments/schedule.ts";
import { requireClient } from "@/modules/auth/session.ts";
import { listServices } from "@/modules/catalog/service.ts";
import { listPets } from "@/modules/pets/service.ts";
import { getDb } from "@/shared/db/connection.ts";

export default async function Page() {
  const user = await requireClient();
  const pets = listPets(getDb(), user);
  const today = clinicNow().slice(0, 10);
  return (
    <div className="narrow">
      <h1>Agenda una cita</h1>
      {pets.length === 0 ? (
        <p className="empty">Primero <Link href="/mi-cuenta/mascotas/nueva">registra a tu mascota</Link>.</p>
      ) : (
        <BookingForm pets={pets} services={listServices(getDb())} minDay={today} maxDay={addDays(today, MAX_DAYS_AHEAD)} />
      )}
    </div>
  );
}
