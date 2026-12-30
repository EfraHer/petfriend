import Link from "next/link";
import { formatDateTime, formatMoney } from "@/shared/format.ts";
import { ActionForm } from "@/shared/ui/ActionForm";
import { changeStatusAction } from "./actions.ts";
import { type Appointment, canMove, type Status, STATUS_LABEL } from "./domain.ts";

const ACTIONS: [Status, string][] = [
  ["confirmed", "Confirmar"],
  ["completed", "Marcar atendida"],
  ["cancelled", "Cancelar cita"],
];

export function AppointmentList({ items, staff = false }: { items: Appointment[]; staff?: boolean }) {
  return (
    <ul className="appointments">
      {items.map((item) => {
        const actions = ACTIONS.filter(
          ([to]) => canMove(item.status, to) && (staff || (to === "cancelled" && item.status === "pending")),
        );
        return (
          <li key={item.id}>
            <div>
              <h3>{formatDateTime(item.starts_at)}</h3>
              <p>
                {item.service_name} para {staff ? <Link href={`/panel/mascotas/${item.pet_id}`}>{item.pet_name}</Link> : item.pet_name}.
                {" "}Costo aproximado: {formatMoney(item.estimated_cents)}
              </p>
              {staff && (
                <p><Link href={`/panel/clientes/${item.owner_id}`}>{item.owner_name}</Link>, tel. {item.owner_phone}</p>
              )}
            </div>
            <span className={`status status-${item.status}`}>{STATUS_LABEL[item.status]}</span>
            {actions.length > 0 && (
              <div className="appointment-actions">
                {actions.map(([to, label]) => (
                  <ActionForm key={to} className="inline-form" action={changeStatusAction.bind(null, item.id, to)}
                    submit={label} buttonClass={to === "cancelled" ? "button button-quiet" : "button button-small"} />
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
