import { ROLE_LABEL } from "@/modules/auth/permissions.ts";
import { requirePermission } from "@/modules/auth/session.ts";
import { changeStaffRoleAction, createStaffAction } from "@/modules/users/actions.ts";
import { listStaff } from "@/modules/users/service.ts";
import { getDb } from "@/shared/db/connection.ts";
import { ActionForm } from "@/shared/ui/ActionForm";
import { ContactFields } from "@/shared/ui/Field";

const options = (
  <>
    <option value="reception">{ROLE_LABEL.reception}</option>
    <option value="admin">{ROLE_LABEL.admin}</option>
  </>
);

export default async function Page() {
  const user = await requirePermission("staff:manage");
  return (
    <div className="split">
      <section>
        <h1>Equipo</h1>
        <ul className="rows rows-team">
          {listStaff(getDb(), user).map((person) => (
            <li key={person.id}>
              <div><strong>{person.name}</strong><span>{person.email}</span></div>
              {person.role === "owner" ? <span>{ROLE_LABEL.owner}</span> : (
                <ActionForm className="inline-form" action={changeStaffRoleAction.bind(null, person.id)} submit="Cambiar rol" buttonClass="button button-small">
                  <select name="role" defaultValue={person.role} aria-label={`Rol de ${person.name}`}>{options}</select>
                </ActionForm>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="aside">
        <h2>Agregar persona</h2>
        <ActionForm action={createStaffAction} submit="Agregar al equipo">
          <ContactFields />
          <label className="field"><span>Rol</span><select name="role">{options}</select></label>
        </ActionForm>
      </section>
    </div>
  );
}
