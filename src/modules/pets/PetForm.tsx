import { ActionForm, type FormAction } from "@/shared/ui/ActionForm";
import { Field } from "@/shared/ui/Field";
import { type Pet, SIZES, SPECIES } from "./domain.ts";

export function PetForm({ action, pet, today }: { action: FormAction; pet?: Pet; today: string }) {
  return (
    <ActionForm action={action} submit={pet ? "Guardar cambios" : "Registrar mascota"}>
      <Field label="Nombre" name="name" defaultValue={pet?.name} required maxLength={40} />
      <div className="form-row">
        <label className="field">
          <span>Especie</span>
          <select name="species" defaultValue={pet?.species ?? ""} required>
            <option value="" disabled>Elige una</option>
            {SPECIES.map((species) => <option key={species}>{species}</option>)}
          </select>
        </label>
        <Field label="Raza" name="breed" defaultValue={pet?.breed} required maxLength={60} />
      </div>
      <div className="form-row">
        <Field label="Pelo o plumaje" name="coat" defaultValue={pet?.coat} hint="Por ejemplo: corto, café" required maxLength={60} />
        <label className="field">
          <span>Tamaño</span>
          <select name="size" defaultValue={pet?.size ?? ""} required>
            <option value="" disabled>Elige uno</option>
            {Object.entries(SIZES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="form-row">
        <Field label="Peso en kg" name="weight_kg" type="number" step="any" min="0.01" max="150" defaultValue={pet?.weight_kg} required />
        <Field label="Fecha de nacimiento" name="birth_date" type="date" max={today} defaultValue={pet?.birth_date} hint="Puede ser aproximada" required />
      </div>
      <label className="field">
        <span>Notas para la veterinaria (opcional)</span>
        <textarea name="notes" rows={3} maxLength={500} defaultValue={pet?.notes} />
      </label>
    </ActionForm>
  );
}
