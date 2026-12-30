import { all, type Db, one, run } from "../../shared/db/connection.ts";
import { AppError } from "../../shared/errors.ts";
import { formatMoney } from "../../shared/format.ts";
import { record } from "../audit/service.ts";
import { type Actor, assertCan } from "../auth/permissions.ts";
import type { Service } from "./domain.ts";

export const listServices = (db: Db) => all<Service>(db, "SELECT * FROM services ORDER BY id");

export function getService(db: Db, id: number): Service {
  const service = one<Service>(db, "SELECT * FROM services WHERE id = ?", id);
  if (!service) throw new AppError("Elige un servicio de la lista.");
  return service;
}

export function updatePrice(db: Db, actor: Actor, serviceId: number, pesos: number): void {
  assertCan(actor, "services:edit");
  if (!Number.isInteger(pesos) || pesos < 1 || pesos > 100_000)
    throw new AppError("Escribe un precio en pesos, sin centavos, entre 1 y 100,000.");
  const service = getService(db, serviceId);
  run(db, "UPDATE services SET base_price_cents = ? WHERE id = ?", pesos * 100, serviceId);
  record(db, actor, `Cambió el precio de ${service.name}: ${formatMoney(service.base_price_cents)} → ${formatMoney(pesos * 100)}`);
}
