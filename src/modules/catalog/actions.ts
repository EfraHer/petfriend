"use server";

import { revalidatePath } from "next/cache";
import { attempt } from "../../shared/action.ts";
import { getDb } from "../../shared/db/connection.ts";
import type { FormState } from "../../shared/ui/ActionForm";
import { requireUser } from "../auth/session.ts";
import { updatePrice } from "./service.ts";

export async function updatePriceAction(serviceId: number, _: FormState, data: FormData) {
  return attempt(async () => {
    updatePrice(getDb(), await requireUser(), Number(serviceId), Number(data.get("price")));
    revalidatePath("/", "layout");
    return { success: "Precio guardado." };
  });
}
