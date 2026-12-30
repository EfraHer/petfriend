import Link from "next/link";
import { requirePermission } from "@/modules/auth/session.ts";
import { createClientAction } from "@/modules/users/actions.ts";
import { listClients } from "@/modules/users/service.ts";
import { getDb } from "@/shared/db/connection.ts";
import { ActionForm } from "@/shared/ui/ActionForm";
import { ContactFields } from "@/shared/ui/Field";

export default async function Page({ searchParams }: PageProps<"/panel/clientes">) {
  const user = await requirePermission("panel:view");
  const { buscar } = await searchParams;
  const search = typeof buscar === "string" ? buscar : "";
  const clients = listClients(getDb(), user, search);
  return (
    <div className="split">
      <section>
        <h1>Clientes</h1>
        <form className="search" role="search">
          <input type="search" name="buscar" defaultValue={search} aria-label="Buscar por nombre, teléfono o correo" placeholder="Nombre, teléfono o correo" />
          <button className="button button-small">Buscar</button>
        </form>
        {clients.length === 0 ? <p className="empty">No hay clientes que coincidan.</p> : (
          <ul className="rows">
            {clients.map((client) => (
              <li key={client.id}>
                <Link href={`/panel/clientes/${client.id}`}>{client.name}</Link>
                <span>{client.phone}</span>
                <span>{client.pets === 1 ? "1 mascota" : `${client.pets} mascotas`}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="aside">
        <h2>Registrar por teléfono</h2>
        <ActionForm action={createClientAction} submit="Registrar cliente"><ContactFields /></ActionForm>
      </section>
    </div>
  );
}
