import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Huella del PDF vigente: permite saber qué versión aceptó cada persona aunque el archivo cambie. */
export function currentTermsHash(): string {
  const file = join(process.cwd(), "public", "legal", "terminos-y-condiciones.pdf");
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}
