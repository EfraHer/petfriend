"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { attempt, formValues } from "../../shared/action.ts";
import { getDb } from "../../shared/db/connection.ts";
import type { FormState } from "../../shared/ui/ActionForm";
import { contactSchema } from "../auth/service.ts";
import { requireUser } from "../auth/session.ts";
import { changeStaffRole, createClient, createStaff } from "./service.ts";

const roleSchema = z.enum(["reception", "admin"], "Elige un rol.");

export async function createClientAction(_: FormState, data: FormData) {
  return attempt(async () => {
    const { code } = createClient(getDb(), await requireUser(), contactSchema.parse(formValues(data)));
    revalidatePath("/panel/clientes");
    return { success: "Cliente registrado. Ya puedes agregar a su mascota.", code };
  });
}

export async function createStaffAction(_: FormState, data: FormData) {
  return attempt(async () => {
    const contact = contactSchema.parse(formValues(data));
    const { code } = createStaff(getDb(), await requireUser(), contact, roleSchema.parse(data.get("role")));
    revalidatePath("/panel/equipo");
    return { success: "Persona agregada al equipo.", code };
  });
}

export async function changeStaffRoleAction(userId: number, _: FormState, data: FormData) {
  return attempt(async () => {
    changeStaffRole(getDb(), await requireUser(), Number(userId), roleSchema.parse(data.get("role")));
    revalidatePath("/panel/equipo");
    return { success: "Rol actualizado." };
  });
}
