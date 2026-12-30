import type { Metadata } from "next";
import Link from "next/link";
import { loginAction } from "@/modules/auth/actions.ts";
import { ActionForm } from "@/shared/ui/ActionForm";
import { Field } from "@/shared/ui/Field";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function Page() {
  return (
    <>
      <h1>Inicia sesión</h1>
      <ActionForm action={loginAction} submit="Iniciar sesión">
        <Field label="Correo" name="email" type="email" autoComplete="email" required />
        <Field label="Contraseña" name="password" type="password" autoComplete="current-password" required />
      </ActionForm>
      <p>¿Aún no tienes cuenta? <Link href="/registro">Crear cuenta</Link></p>
      <p>¿Te registramos por teléfono? <Link href="/activar">Activar cuenta</Link></p>
    </>
  );
}
