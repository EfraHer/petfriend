import type { Size } from "../pets/domain.ts";

export type Service = {
  id: number;
  slug: string;
  name: string;
  description: string;
  base_price_cents: number;
  price_by_size: number;
};

const SIZE_FACTOR: Record<Size, number> = { small: 1, medium: 1.25, large: 1.5 };

/** Costo aproximado, redondeado a decenas de pesos. */
export function estimateCost(
  service: Pick<Service, "base_price_cents" | "price_by_size">,
  size: Size,
): number {
  const factor = service.price_by_size ? SIZE_FACTOR[size] : 1;
  return Math.round((service.base_price_cents * factor) / 1000) * 1000;
}
