import { clinicNow } from "@/modules/appointments/schedule.ts";
import { requireClient } from "@/modules/auth/session.ts";
import { createPetAction } from "@/modules/pets/actions.ts";
import { PetForm } from "@/modules/pets/PetForm";

export default async function Page() {
  const user = await requireClient();
  return (
    <div className="narrow">
      <h1>Registra a tu mascota</h1>
      <p>Podrás corregir estos datos hasta que la veterinaria confirme su cita.</p>
      <PetForm action={createPetAction.bind(null, user.id)} today={clinicNow().slice(0, 10)} />
    </div>
  );
}
