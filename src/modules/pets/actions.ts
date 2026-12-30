"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { attempt, formValues } from "../../shared/action.ts";
import { getDb } from "../../shared/db/connection.ts";
import type { FormState } from "../../shared/ui/ActionForm";
import { requireUser } from "../auth/session.ts";
import { petSchema } from "./domain.ts";
import { createPet, updatePet } from "./service.ts";

export async function createPetAction(ownerId: number, _: FormState, data: FormData) {
  return attempt(async () => {
    const user = await requireUser();
    createPet(getDb(), user, Number(ownerId), petSchema.parse(formValues(data)));
    redirect(user.role === "client" ? "/mi-cuenta" : `/panel/clientes/${Number(ownerId)}`);
  });
}

export async function updatePetAction(petId: number, _: FormState, data: FormData) {
  return attempt(async () => {
    const user = await requireUser();
    updatePet(getDb(), user, Number(petId), petSchema.parse(formValues(data)));
    revalidatePath("/", "layout");
    return { success: "Cambios guardados." };
  });
}
