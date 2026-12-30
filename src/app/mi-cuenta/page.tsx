import Link from "next/link";
import { AppointmentList } from "@/modules/appointments/AppointmentList";
import { clinicNow } from "@/modules/appointments/schedule.ts";
import { listForOwner } from "@/modules/appointments/service.ts";
import { requireClient } from "@/modules/auth/session.ts";
import { Cartilla } from "@/modules/pets/Cartilla";
import { listPets } from "@/modules/pets/service.ts";
import { getDb } from "@/shared/db/connection.ts";

export default async function Page() {
  const user = await requireClient();
  const pets = listPets(getDb(), user);
  const appointments = listForOwner(getDb(), user);
  const today = clinicNow().slice(0, 10);
  return (
    <>
      <div className="page-head">
        <h1>Mis mascotas</h1>
        <Link className="button button-outline" href="/mi-cuenta/mascotas/nueva">Registrar mascota</Link>
      </div>
      {pets.length === 0 ? (
        <p className="empty">Registra a tu mascota para poder agendar su primera cita.</p>
      ) : (
        <div className="cartillas">
          {pets.map((pet) => (
            <Cartilla key={pet.id} pet={pet} today={today}>
              <Link href={`/mi-cuenta/mascotas/${pet.id}`}>{pet.locked ? "Ver ficha" : "Editar ficha"}</Link>
            </Cartilla>
          ))}
        </div>
      )}
      <div className="page-head">
        <h2>Mis citas</h2>
        {pets.length > 0 && <Link className="button" href="/mi-cuenta/citas/nueva">Agendar cita</Link>}
      </div>
      {appointments.length === 0 ? <p className="empty">Todavía no tienes citas.</p> : <AppointmentList items={appointments} />}
    </>
  );
}
