"use client";

import { useRef, useState } from "react";
import { TERMS_URL } from "./terms.ts";

// Oculta la barra del visor: la ventana ya tiene sus propios botones.
const PREVIEW_URL = `${TERMS_URL}#toolbar=0&navpanes=0&view=FitH`;

export function TermsDialog({ label }: { label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [open, setOpen] = useState(false);

  function print() {
    try {
      frame.current!.contentWindow!.focus();
      frame.current!.contentWindow!.print();
    } catch {
      // Algunos navegadores no permiten imprimir el visor integrado.
      window.open(TERMS_URL, "_blank", "noopener");
    }
  }

  return (
    <>
      <button type="button" className="link-button" onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
        {label}
      </button>
      <dialog ref={dialog} className="terms" aria-label="Términos y condiciones" onClose={() => setOpen(false)}>
        <header>
          <h2>Términos y condiciones</h2>
          <button type="button" className="button button-quiet" onClick={() => dialog.current?.close()}>Cerrar</button>
        </header>
        {!open ? <div /> : navigator.pdfViewerEnabled === false ? (
          <p className="terms-fallback">Tu navegador no muestra archivos PDF aquí. Descárgalo o ábrelo en otra pestaña.</p>
        ) : (
          <iframe ref={frame} src={PREVIEW_URL} title="Vista previa de los términos y condiciones" />
        )}
        <footer>
          <a className="button" href={TERMS_URL} download>Descargar</a>
          <button type="button" className="button button-outline" onClick={print}>Imprimir</button>
          <a href={TERMS_URL} target="_blank" rel="noopener">Abrir en otra pestaña</a>
        </footer>
      </dialog>
    </>
  );
}

export function TermsField() {
  return (
    <div className="terms-field">
      <label>
        <input type="checkbox" name="terms" required />
        <span>Acepto los términos y condiciones</span>
      </label>
      <TermsDialog label="Leer los términos" />
    </div>
  );
}
