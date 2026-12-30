import type { Metadata } from "next";
import { requireClient } from "@/modules/auth/session.ts";
import { AppShell } from "@/shared/ui/AppShell";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell user={await requireClient()} links={[["/mi-cuenta", "Mis mascotas"], ["/mi-cuenta/citas/nueva", "Agendar cita"]]}>
      {children}
    </AppShell>
  );
}
