import { CLINIC } from "../../shared/clinic.ts";

/** Todas las horas son locales de la clínica, con formato "YYYY-MM-DDTHH:mm". */
export function clinicNow(date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: CLINIC.timeZone,
    dateStyle: "short",
    timeStyle: "short",
  }).format(date).replace(" ", "T");
}

export const MAX_DAYS_AHEAD = 60;

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function isRealDay(day: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
}

/** Lunes a viernes de 9 a 18:30, sábado de 9 a 13:30, domingo cerrado. Citas cada 30 minutos. */
export function slotsForDay(day: string, now: string): string[] {
  if (!isRealDay(day)) return [];
  const today = now.slice(0, 10);
  if (day < today || day > addDays(today, MAX_DAYS_AHEAD)) return [];
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  if (weekday === 0) return [];
  const closing = weekday === 6 ? 14 : 19;
  const slots: string[] = [];
  for (let hour = 9; hour < closing; hour++)
    for (const minute of ["00", "30"]) slots.push(`${day}T${String(hour).padStart(2, "0")}:${minute}`);
  return slots.filter((slot) => slot > now);
}
