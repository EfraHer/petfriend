import type { Metadata } from "next";
import Link from "next/link";
import { registerAction } from "@/modules/auth/actions.ts";
import { TermsField } from "@/modules/legal/TermsDialog";
import { ActionForm } from "@/shared/ui/ActionForm";
import { ContactFields, Field } from "@/shared/ui/Field";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function Page() {
  return (
    <>
      <h1>Crea tu cuenta</h1>
      <p>Después podrás registrar a tu mascota y agendar su primera cita.</p>
      <ActionForm action={registerAction} submit="Crear cuenta">
        <ContactFields />
        <Field label="Contraseña" name="password" type="password" autoComplete="new-password" minLength={8} hint="Mínimo 8 caracteres" required />
        <TermsField />
      </ActionForm>
      <p>¿Ya tienes cuenta? <Link href="/ingresar">Iniciar sesión</Link></p>
    </>
  );
}
