import { z } from "zod";

export const SPECIES = ["Perro", "Gato", "Conejo", "Ave", "Hámster", "Otro"] as const;

export const SIZES = { small: "Chico", medium: "Mediano", large: "Grande" } as const;
export type Size = keyof typeof SIZES;

export type Pet = {
  id: number;
  owner_id: number;
  name: string;
  species: string;
  breed: string;
  coat: string;
  size: Size;
  weight_kg: number;
  birth_date: string;
  notes: string;
  /** Verdadero si la veterinaria ya confirmó o atendió una cita de esta mascota. */
  locked: boolean;
};

export const petSchema = z.object({
  name: z.string().trim().min(1, "Escribe el nombre de tu mascota.").max(40),
  species: z.enum(SPECIES, "Elige la especie."),
  breed: z.string().trim().min(1, "Escribe la raza, o “Criollo” si no la sabes.").max(60),
  coat: z.string().trim().min(1, "Describe su pelo o plumaje.").max(60),
  size: z.enum(["small", "medium", "large"], "Elige el tamaño."),
  weight_kg: z.coerce
    .number("Escribe el peso en kilos.")
    .positive("El peso debe ser mayor a cero.")
    .max(150, "Revisa el peso: el máximo es 150 kg."),
  birth_date: z.iso.date("Escribe una fecha de nacimiento, aunque sea aproximada."),
  notes: z.string().trim().max(500, "Las notas no pueden pasar de 500 caracteres.").default(""),
});
export type PetInput = z.infer<typeof petSchema>;

/** Edad legible a partir de dos fechas "YYYY-MM-DD". */
export function describeAge(birthDate: string, today: string): string {
  const [by = 0, bm = 0, bd = 0] = birthDate.split("-").map(Number);
  const [ty = 0, tm = 0, td = 0] = today.split("-").map(Number);
  const months = (ty - by) * 12 + (tm - bm) - (td < bd ? 1 : 0);
  if (months < 1) return "Menos de 1 mes";
  if (months < 12) return months === 1 ? "1 mes" : `${months} meses`;
  const years = Math.floor(months / 12);
  return years === 1 ? "1 año" : `${years} años`;
}
