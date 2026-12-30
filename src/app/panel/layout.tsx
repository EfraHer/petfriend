import type { Metadata } from "next";
import { can } from "@/modules/auth/permissions.ts";
import { requirePermission } from "@/modules/auth/session.ts";
import { AppShell } from "@/shared/ui/AppShell";

export const metadata: Metadata = { title: "Panel" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requirePermission("panel:view");
  const links: [string, string][] = [["/panel", "Agenda"], ["/panel/clientes", "Clientes"]];
  if (can(user.role, "services:edit")) links.push(["/panel/servicios", "Servicios"]);
  if (can(user.role, "staff:manage")) links.push(["/panel/equipo", "Equipo"]);
  if (can(user.role, "audit:view")) links.push(["/panel/historial", "Historial"]);
  return <AppShell user={user} links={links}>{children}</AppShell>;
}
