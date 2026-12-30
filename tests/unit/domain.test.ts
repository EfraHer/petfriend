import { describe, expect, it } from "vitest";
import { canMove } from "../../src/modules/appointments/domain.ts";
import { addDays, clinicNow, slotsForDay } from "../../src/modules/appointments/schedule.ts";
import { hashPassword, newActivationCode, verifyPassword } from "../../src/modules/auth/password.ts";
import { assertCan, can } from "../../src/modules/auth/permissions.ts";
import { estimateCost } from "../../src/modules/catalog/domain.ts";
import { describeAge, petSchema } from "../../src/modules/pets/domain.ts";

describe("permisos", () => {
  it("solo Administración y Dirección corrigen fichas confirmadas", () => {
    expect(["client", "reception", "admin", "owner"].map((r) => can(r as never, "pets:edit-locked")))
      .toEqual([false, false, true, true]);
  });
  it("solo Dirección maneja al equipo", () => {
    expect(can("admin", "staff:manage")).toBe(false);
    expect(can("owner", "staff:manage")).toBe(true);
  });
  it("al negar un permiso dice a quién pedírselo", () => {
    expect(() => assertCan({ id: 1, role: "reception" }, "services:edit")).toThrow(/Administración/);
  });
});

describe("horarios", () => {
  const monday = "2026-03-02";
  it("abre de lunes a sábado y cierra el domingo", () => {
    const now = `${monday}T00:00`;
    expect(slotsForDay(monday, now)).toHaveLength(20);
    expect(slotsForDay("2026-03-07", now)).toHaveLength(10);
    expect(slotsForDay("2026-03-08", now)).toEqual([]);
  });
  it("no ofrece horas pasadas, fechas inválidas ni muy lejanas", () => {
    expect(slotsForDay(monday, `${monday}T18:00`)).toEqual([`${monday}T18:30`]);
    expect(slotsForDay("2026-02-30", "2026-02-01T00:00")).toEqual([]);
    expect(slotsForDay(addDays(monday, 61), `${monday}T00:00`)).toEqual([]);
  });
  it("usa la hora de la clínica, no la del servidor", () => {
    expect(clinicNow(new Date("2026-03-02T03:00:00Z"))).toBe("2026-03-01T21:00");
  });
});

describe("costo aproximado", () => {
  it("solo cambia con el tamaño cuando el servicio lo indica", () => {
    expect(estimateCost({ base_price_cents: 30000, price_by_size: 1 }, "large")).toBe(45000);
    expect(estimateCost({ base_price_cents: 30000, price_by_size: 0 }, "large")).toBe(30000);
  });
});

describe("mascotas", () => {
  it("describe la edad", () => {
    expect(describeAge("2026-01-31", "2026-02-28")).toBe("Menos de 1 mes");
    expect(describeAge("2025-10-01", "2026-03-02")).toBe("5 meses");
    expect(describeAge("2025-03-02", "2026-03-02")).toBe("1 año");
    expect(describeAge("2020-03-03", "2026-03-02")).toBe("5 años");
  });
  it("rechaza un peso de cero", () => {
    expect(petSchema.shape.weight_kg.safeParse("0").success).toBe(false);
  });
});

describe("citas y contraseñas", () => {
  it("una cita atendida o cancelada ya no cambia", () => {
    expect(canMove("pending", "confirmed")).toBe(true);
    expect(canMove("completed", "cancelled")).toBe(false);
    expect(canMove("cancelled", "confirmed")).toBe(false);
  });
  it("verifica contraseñas sin guardarlas en claro", () => {
    const stored = hashPassword("una-clave-larga");
    expect(stored).not.toContain("una-clave-larga");
    expect(verifyPassword("una-clave-larga", stored)).toBe(true);
    expect(verifyPassword("otra", stored)).toBe(false);
  });
  it("genera códigos fáciles de dictar", () => {
    expect(newActivationCode()).toMatch(/^[2-9A-HJ-KM-NP-Z]{10}$/);
  });
});
