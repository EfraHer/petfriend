"use client";

import { type ReactNode, startTransition, useActionState } from "react";

export type FormState = { error?: string; success?: string; code?: string };
export type FormAction = (state: FormState, data: FormData) => Promise<FormState>;

/** Formulario que conserva lo escrito si hay un error y anuncia el resultado. */
export function ActionForm({
  action,
  submit,
  children,
  className = "form",
  buttonClass = "button",
}: {
  action: FormAction;
  submit: string;
  children?: ReactNode;
  className?: string;
  buttonClass?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      action={dispatch}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {children}
      <button className={buttonClass} disabled={pending}>
        {pending ? "Guardando…" : submit}
      </button>
      <div aria-live="polite" className="form-result">
        {state.error && <p className="notice notice-error">{state.error}</p>}
        {state.success && <p className="notice notice-ok">{state.success}</p>}
        {state.code && (
          <p className="notice notice-ok">
            Código de activación: <strong className="code">{state.code}</strong>. Díctalo ahora: no se volverá a
            mostrar. La persona lo usa en “Activar cuenta”.
          </p>
        )}
      </div>
    </form>
  );
}
