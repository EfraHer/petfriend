import type { Metadata } from "next";
import Link from "next/link";
import { activateAction } from "@/modules/auth/actions.ts";
import { TermsField } from "@/modules/legal/TermsDialog";
import { ActionForm } from "@/shared/ui/ActionForm";
import { Field } from "@/shared/ui/Field";

export const metadata: Metadata = { title: "Activar cuenta" };

export default function Page() {
  return (
    <>
      <h1>Activa tu cuenta</h1>
      <p>Usa el código que te dio recepción y elige tu contraseña.</p>
      <ActionForm action={activateAction} submit="Activar cuenta">
        <Field label="Correo" name="email" type="email" autoComplete="email" required />
        <Field label="Código de activación" name="code" autoComplete="one-time-code" required />
        <Field label="Contraseña nueva" name="password" type="password" autoComplete="new-password" minLength={8} hint="Mínimo 8 caracteres" required />
        <TermsField />
      </ActionForm>
      <p><Link href="/ingresar">Volver a iniciar sesión</Link></p>
    </>
  );
}
