import type { ComponentProps } from "react";

type Props = { label: string; hint?: string } & ComponentProps<"input">;

export function Field({ label, hint, ...input }: Props) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...input} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function ContactFields() {
  return (
    <>
      <Field label="Nombre completo" name="name" autoComplete="name" required maxLength={80} />
      <Field label="Correo" name="email" type="email" autoComplete="email" required />
      <Field label="Teléfono" name="phone" type="tel" autoComplete="tel" hint="10 dígitos" required />
    </>
  );
}
