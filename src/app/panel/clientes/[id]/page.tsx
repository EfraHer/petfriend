import Link from "next/link";
import { notFound } from "next/navigation";
import { AppointmentList } from "@/modules/appointments/AppointmentList";
import { BookingForm } from "@/modules/appointments/BookingForm";
import { addDays, clinicNow, MAX_DAYS_AHEAD } from "@/modules/appointments/schedule.ts";
import { listForOwner } from "@/modules/appointments/service.ts";
import { requirePermission } from "@/modules/auth/session.ts";
import { listServices } from "@/modules/catalog/service.ts";
import { createPetAction } from "@/modules/pets/actions.ts";
import { Cartilla } from "@/modules/pets/Cartilla";
import { PetForm } from "@/modules/pets/PetForm";
import { canEditPet, listPets } from "@/modules/pets/service.ts";
import { getClient } from "@/modules/users/service.ts";
import { getDb } from "@/shared/db/connection.ts";
import { AppError } from "@/shared/errors.ts";

export default async function Page({ params }: PageProps<"/panel/clientes/[id]">) {
  const user = await requirePermission("panel:view");
  const db = getDb();
  const id = Number((await params).id) || 0;
  let client;
  try {
    client = getClient(db, user, id);
  } catch (error) {
    if (error instanceof AppError) notFound();
    throw error;
  }
  const pets = listPets(db, user, id);
  const appointments = listForOwner(db, user, id);
  const today = clinicNow().slice(0, 10);
  return (
    <>
      <h1>{client.name}</h1>
      <p>Tel. {client.phone}, {client.email}</p>
      {pets.length === 0 ? <p className="empty">Este cliente aún no tiene mascotas registradas.</p> : (
        <div className="cartillas">
          {pets.map((pet) => (
            <Cartilla key={pet.id} pet={pet} today={today}>
              <Link href={`/panel/mascotas/${pet.id}`}>{canEditPet(user, pet) ? "Editar ficha" : "Ver ficha"}</Link>
            </Cartilla>
          ))}
        </div>
      )}
      <div className="split split-even">
        {pets.length > 0 && (
          <section>
            <h2>Agendar cita</h2>
            <BookingForm pets={pets} services={listServices(db)} minDay={today} maxDay={addDays(today, MAX_DAYS_AHEAD)} />
          </section>
        )}
        <section>
          <h2>Registrar mascota</h2>
          <PetForm action={createPetAction.bind(null, id)} today={today} />
        </section>
      </div>
      {appointments.length > 0 && <><h2>Citas</h2><AppointmentList items={appointments} staff /></>}
    </>
  );
}
