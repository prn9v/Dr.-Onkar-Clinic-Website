import { getActor } from "@/lib/admin/auth";
import { can } from "@/lib/admin/roles";
import { modeOf } from "@/lib/booking/mode";
import { getAvailability } from "@/lib/booking/service";

export const dynamic = "force-dynamic";

/** Free times for staff: no notice period, and more days than patients see. */
export async function GET(request: Request) {
  const actor = await getActor();
  if (!actor || actor.mustChangePassword || !can(actor, "bookings")) return Response.json({ error: "forbidden" }, { status: 403 });
  return Response.json({ days: await getAvailability(new Date(), { staff: true, mode: modeOf(request) }) }, { headers: { "Cache-Control": "private, no-store" } });
}
