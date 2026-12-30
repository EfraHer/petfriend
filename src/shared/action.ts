import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { AppError } from "./errors.ts";
import type { FormState } from "./ui/ActionForm";

/** Convierte los errores esperados en un mensaje; los inesperados se registran sin exponerlos. */
export async function attempt(work: () => Promise<FormState | void>): Promise<FormState> {
  try {
    return (await work()) ?? {};
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AppError) return { error: error.message };
    if (error instanceof z.ZodError) return { error: error.issues[0]?.message ?? "Revisa los datos." };
    console.error(error);
    return { error: "No se pudo guardar. Inténtalo de nuevo." };
  }
}

export const formValues = (data: FormData) => Object.fromEntries(data);
