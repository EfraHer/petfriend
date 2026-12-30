"use client";

import Image from "next/image";
import { useState } from "react";

const CARES = [
  { id: "perro", label: "Perros", photo: "/images/paseo.jpg", alt: "Dos perros corriendo por un camino de tierra",
    tips: ["Paseo diario, aunque tengan patio: también necesitan oler y explorar.", "Nunca les des chocolate, uvas ni productos con xilitol.", "Cepilla sus dientes varias veces por semana."] },
  { id: "gato", label: "Gatos", photo: "/images/gato.jpg", alt: "Gato blanco y negro asomado, con fondo verde",
    tips: ["Un arenero por gato y uno extra, lejos de su comida.", "Si deja de comer un día completo, llámanos.", "Nunca le des paracetamol: es tóxico para ellos."] },
  { id: "conejo", label: "Conejos", photo: "/images/conejo.jpg", alt: "Conejo blanco sobre el pasto",
    tips: ["Heno disponible todo el día: es la base de su dieta.", "Sus dientes no dejan de crecer; hay que revisarlos.", "Sostén siempre sus patas traseras al cargarlo."] },
  { id: "ave", label: "Aves", photo: "/images/ave.jpg", alt: "Perico verde sobre una rama",
    tips: ["Tiempo fuera de la jaula y compañía todos los días.", "Lejos de la cocina: el humo del teflón es peligroso.", "No les des aguacate."] },
  { id: "hamster", label: "Hámsters", photo: "/images/hamster.jpg", alt: "Hámster color crema comiendo una semilla",
    tips: ["Rueda de superficie sólida, sin barrotes.", "Duerme de día: evita despertarlo.", "Capa profunda de sustrato para que pueda excavar."] },
] as const;

export function Cares() {
  const [selected, setSelected] = useState<(typeof CARES)[number]["id"]>("perro");
  const care = CARES.find((item) => item.id === selected)!;
  return (
    <div className="cares">
      <div className="cares-photo">
        <Image key={care.id} src={care.photo} alt={care.alt} fill sizes="(max-width: 800px) 100vw, 55vw" />
      </div>
      <div className="cares-text">
        <div className="chips" role="group" aria-label="Elige una mascota">
          {CARES.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <ul aria-live="polite">{care.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
      </div>
    </div>
  );
}
