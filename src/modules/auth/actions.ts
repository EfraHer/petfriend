"use server";

import { redirect } from "next/navigation";
import { attempt, formValues } from "../../shared/action.ts";
import { getDb } from "../../shared/db/connection.ts";
import type { FormState } from "../../shared/ui/ActionForm";
import { activate, activateSchema, authenticate, register, registerSchema } from "./service.ts";
import { closeSession, homeFor, startSession } from "./session.ts";

export async function loginAction(_: FormState, data: FormData) {
  return attempt(async () => {
    const id = authenticate(getDb(), String(data.get("email") ?? ""), String(data.get("password") ?? ""));
    redirect(homeFor(await startSession(id)));
  });
}

export async function registerAction(_: FormState, data: FormData) {
  return attempt(async () => {
    await startSession(register(getDb(), registerSchema.parse(formValues(data))));
    redirect("/mi-cuenta");
  });
}

export async function activateAction(_: FormState, data: FormData) {
  return attempt(async () => {
    const id = activate(getDb(), activateSchema.parse(formValues(data)));
    redirect(homeFor(await startSession(id)));
  });
}

export async function logoutAction() {
  await closeSession();
  redirect("/");
}
