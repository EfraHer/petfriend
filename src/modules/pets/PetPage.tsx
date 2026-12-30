import { notFound } from "next/navigation";
import { getDb } from "@/shared/db/connection.ts";
import { AppError } from "@/shared/errors.ts";
import { clinicNow } from "../appointments/schedule.ts";
import type { Actor } from "../auth/permissions.ts";
import { updatePetAction } from "./actions.ts";
import { Cartilla } from "./Cartilla";
import type { Pet } from "./domain.ts";
import { PetForm } from "./PetForm";
import { canEditPet, getPet, lockedMessage } from "./service.ts";

function findPet(actor: Actor, id: number): Pet {
  try {
    return getPet(getDb(), actor, id);
  } catch (error) {
    if (error instanceof AppError) notFound();
    throw error;
  }
}

/** Ficha editable o de solo lectura, según el rol y si ya fue confirmada. */
export function PetPage({ actor, petId }: { actor: Actor; petId: number }) {
  const pet = findPet(actor, petId);
  const today = clinicNow().slice(0, 10);
  const editable = canEditPet(actor, pet);
  return (
    <div className="narrow">
      <h1>Ficha de {pet.name}</h1>
      {!editable && <p className="notice notice-lock">{lockedMessage(actor, pet)}</p>}
      {editable && pet.locked && (
        <p className="notice notice-lock">Esta ficha ya está confirmada. Tu cambio quedará en el historial.</p>
      )}
      {editable ? (
        <PetForm action={updatePetAction.bind(null, pet.id)} pet={pet} today={today} />
      ) : (
        <Cartilla pet={pet} today={today}>{pet.notes && <p>{pet.notes}</p>}</Cartilla>
      )}
    </div>
  );
}
