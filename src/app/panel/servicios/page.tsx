import { requirePermission } from "@/modules/auth/session.ts";
import { updatePriceAction } from "@/modules/catalog/actions.ts";
import { listServices } from "@/modules/catalog/service.ts";
import { getDb } from "@/shared/db/connection.ts";
import { ActionForm } from "@/shared/ui/ActionForm";

export default async function Page() {
  await requirePermission("services:edit");
  return (
    <>
      <h1>Servicios</h1>
      <p>El precio nuevo se usa en las próximas citas. Las que ya están agendadas conservan el suyo.</p>
      <ul className="rows">
        {listServices(getDb()).map((service) => (
          <li key={service.id}>
            <strong>{service.name}</strong>
            <span>{service.price_by_size ? "Sube según el tamaño" : "Precio único"}</span>
            <ActionForm className="inline-form" action={updatePriceAction.bind(null, service.id)} submit="Guardar precio" buttonClass="button button-small">
              <input name="price" type="number" min="1" max="100000" step="1" required defaultValue={service.base_price_cents / 100} aria-label={`Precio de ${service.name} en pesos`} />
            </ActionForm>
          </li>
        ))}
      </ul>
    </>
  );
}
