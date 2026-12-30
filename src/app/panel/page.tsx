import { AppointmentList } from "@/modules/appointments/AppointmentList";
import { listAgenda } from "@/modules/appointments/service.ts";
import { requirePermission } from "@/modules/auth/session.ts";
import { getDb } from "@/shared/db/connection.ts";

export default async function Page() {
  const items = listAgenda(getDb(), await requirePermission("panel:view"));
  return (
    <>
      <h1>Agenda</h1>
      <p>Al confirmar una cita, la ficha de la mascota queda bloqueada para el cliente y para Recepción.</p>
      {items.length === 0 ? <p className="empty">No hay citas de hoy en adelante.</p> : <AppointmentList items={items} staff />}
    </>
  );
}
