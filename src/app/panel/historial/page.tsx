import { clinicNow } from "@/modules/appointments/schedule.ts";
import { listAudit } from "@/modules/audit/service.ts";
import { requirePermission } from "@/modules/auth/session.ts";
import { getDb } from "@/shared/db/connection.ts";
import { formatDateTime } from "@/shared/format.ts";

export default async function Page() {
  const entries = listAudit(getDb(), await requirePermission("audit:view"));
  return (
    <>
      <h1>Historial</h1>
      <p>Correcciones a fichas confirmadas, cambios de precio y cambios en el equipo.</p>
      {entries.length === 0 ? <p className="empty">Todavía no hay cambios registrados.</p> : (
        <ul className="rows rows-log">
          {entries.map((entry) => (
            <li key={entry.id}>
              <span>{formatDateTime(clinicNow(new Date(`${entry.created_at.replace(" ", "T")}Z`)))}</span>
              <strong>{entry.actor}</strong>
              <span>{entry.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
