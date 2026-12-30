"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { attempt } from "../../shared/action.ts";
import { getDb } from "../../shared/db/connection.ts";
import type { FormState } from "../../shared/ui/ActionForm";
import { requireUser } from "../auth/session.ts";
import type { Status } from "./domain.ts";
import { book, changeStatus } from "./service.ts";

export async function bookAction(_: FormState, data: FormData) {
  return attempt(async () => {
    const user = await requireUser();
    book(getDb(), user, {
      petId: Number(data.get("petId")),
      serviceId: Number(data.get("serviceId")),
      startsAt: String(data.get("startsAt") ?? ""),
    });
    redirect(user.role === "client" ? "/mi-cuenta" : "/panel");
  });
}

export async function changeStatusAction(id: number, to: Status, _state: FormState, _data: FormData) {
  void _data;
  return attempt(async () => {
    changeStatus(getDb(), await requireUser(), Number(id), to);
    revalidatePath("/", "layout");
  });
}
