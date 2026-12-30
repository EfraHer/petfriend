import { freeSlots } from "@/modules/appointments/service.ts";
import { currentUser } from "@/modules/auth/session.ts";
import { getDb } from "@/shared/db/connection.ts";

/** GET /api/horarios?dia=YYYY-MM-DD → horarios libres de ese día. */
export async function GET(request: Request) {
  if (!(await currentUser())) return Response.json({ error: "Inicia sesión." }, { status: 401 });
  const day = new URL(request.url).searchParams.get("dia") ?? "";
  return Response.json({ slots: freeSlots(getDb(), day) });
}
