import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/modules/auth/actions.ts";
import { ROLE_LABEL } from "@/modules/auth/permissions.ts";
import type { User } from "@/modules/auth/service.ts";
import { Logo } from "./Logo";

export function AppShell({ user, links, children }: { user: User; links: [string, string][]; children: ReactNode }) {
  return (
    <>
      <header className="topbar">
        <Logo />
        <nav aria-label="Cuenta">
          {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="topbar-user">
          <span>{user.name} ({ROLE_LABEL[user.role]})</span>
          <form action={logoutAction}><button className="button button-quiet">Cerrar sesión</button></form>
        </div>
      </header>
      <main className="app">{children}</main>
    </>
  );
}
