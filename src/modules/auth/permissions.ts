import { AppError } from "../../shared/errors.ts";

export type Role = "client" | "reception" | "admin" | "owner";

export type Actor = { id: number; role: Role };

export const ROLE_LABEL: Record<Role, string> = {
  client: "Cliente",
  reception: "Recepción",
  admin: "Administración",
  owner: "Dirección",
};

/** Matriz de permisos. El primer rol de cada lista es a quien se le pide el cambio. */
const PERMISSIONS = {
  "panel:view": ["reception", "admin", "owner"],
  "clients:create": ["reception", "admin", "owner"],
  "appointments:manage": ["reception", "admin", "owner"],
  "pets:edit-locked": ["admin", "owner"],
  "services:edit": ["admin", "owner"],
  "staff:manage": ["owner"],
  "audit:view": ["owner"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly Role[]).includes(role);
}

export function assertCan(actor: Actor, permission: Permission): void {
  if (can(actor.role, permission)) return;
  const who = ROLE_LABEL[PERMISSIONS[permission][0]];
  throw new AppError(`Tu cuenta no tiene permiso para hacer esto. Pídeselo a ${who}.`);
}
