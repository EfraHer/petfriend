import { requireClient } from "@/modules/auth/session.ts";
import { PetPage } from "@/modules/pets/PetPage";

export default async function Page({ params }: PageProps<"/mi-cuenta/mascotas/[id]">) {
  return <PetPage actor={await requireClient()} petId={Number((await params).id) || 0} />;
}
