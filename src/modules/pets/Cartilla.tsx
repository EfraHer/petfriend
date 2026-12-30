import type { ReactNode } from "react";
import { describeAge, type Pet, SIZES } from "./domain.ts";

/** Ficha de la mascota, inspirada en la cartilla de vacunación. El sello indica que ya está confirmada. */
export function Cartilla({ pet, today, children }: { pet: Pet; today: string; children?: ReactNode }) {
  return (
    <article className="cartilla">
      <header>
        <h3>{pet.name}</h3>
        <span>{pet.species}</span>
      </header>
      <dl>
        <div><dt>Raza</dt><dd>{pet.breed}</dd></div>
        <div><dt>Pelo</dt><dd>{pet.coat}</dd></div>
        <div><dt>Tamaño</dt><dd>{SIZES[pet.size]}</dd></div>
        <div><dt>Peso</dt><dd>{pet.weight_kg} kg</dd></div>
        <div><dt>Edad</dt><dd>{describeAge(pet.birth_date, today)}</dd></div>
      </dl>
      {pet.locked && <p className="stamp">Ficha confirmada</p>}
      {children && <footer>{children}</footer>}
    </article>
  );
}
