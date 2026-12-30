import { requirePermission } from "@/modules/auth/session.ts";
import { PetPage } from "@/modules/pets/PetPage";

export default async function Page({ params }: PageProps<"/panel/mascotas/[id]">) {
  return <PetPage actor={await requirePermission("panel:view")} petId={Number((await params).id) || 0} />;
}
