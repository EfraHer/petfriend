const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

export const formatMoney = (cents: number) => money.format(cents / 100);

/** Recibe "YYYY-MM-DDTHH:mm" en hora de la clínica. */
export function formatDateTime(local: string): string {
  const date = new Date(`${local}:00Z`);
  const day = new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
  return `${day}, ${local.slice(11, 16)} h`;
}
