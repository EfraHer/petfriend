"use client";

import { useEffect, useState } from "react";
import { formatMoney } from "@/shared/format.ts";
import { ActionForm } from "@/shared/ui/ActionForm";
import { estimateCost, type Service } from "../catalog/domain.ts";
import type { Pet } from "../pets/domain.ts";
import { bookAction } from "./actions.ts";

type Slots = { day: string; list: string[]; failed?: boolean };

export function BookingForm({ pets, services, minDay, maxDay }: {
  pets: Pet[]; services: Service[]; minDay: string; maxDay: string;
}) {
  const [petId, setPetId] = useState(String(pets[0]?.id ?? ""));
  const [serviceId, setServiceId] = useState(String(services[0]?.id ?? ""));
  const [day, setDay] = useState("");
  const [slots, setSlots] = useState<Slots>();

  useEffect(() => {
    if (!day) return;
    const controller = new AbortController();
    fetch(`/api/horarios?dia=${day}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error())))
      .then((body: { slots: string[] }) => setSlots({ day, list: body.slots }))
      .catch(() => {
        if (!controller.signal.aborted) setSlots({ day, list: [], failed: true });
      });
    return () => controller.abort();
  }, [day]);

  const pet = pets.find((item) => String(item.id) === petId);
  const service = services.find((item) => String(item.id) === serviceId);
  const ready = slots?.day === day ? slots : undefined;

  return (
    <ActionForm action={bookAction} submit="Agendar cita">
      <label className="field">
        <span>Mascota</span>
        <select name="petId" value={petId} onChange={(event) => setPetId(event.target.value)}>
          {pets.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Servicio</span>
        <select name="serviceId" value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
          {services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Día</span>
        <input type="date" min={minDay} max={maxDay} value={day} required onChange={(event) => setDay(event.target.value)} />
        <small>Lunes a sábado</small>
      </label>
      {day && (
        <fieldset className="slots" aria-busy={!ready}>
          <legend>Hora</legend>
          {!ready && <p>Buscando horarios…</p>}
          {ready?.failed && <p>No se pudieron cargar los horarios. Vuelve a elegir el día.</p>}
          {ready && !ready.failed && ready.list.length === 0 && <p>No hay horarios libres ese día. Prueba con otro.</p>}
          {ready?.list.map((slot) => (
            <label key={slot}>
              <input type="radio" name="startsAt" value={slot} required />
              <span>{slot.slice(11)}</span>
            </label>
          ))}
        </fieldset>
      )}
      {pet && service && (
        <p className="estimate">
          Costo aproximado <strong>{formatMoney(estimateCost(service, pet.size))}</strong>
          <small>El precio final se confirma en la consulta.</small>
        </p>
      )}
    </ActionForm>
  );
}
