import { isBookingReady } from "@/lib/booking/messaging";
import { getAvailability } from "@/lib/booking/service";

export const dynamic = "force-dynamic";

/** Free times for the next days. Contains nothing about who booked the others. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!isBookingReady()) return Response.json({ error: "unavailable" }, { status: 503, headers });
  try {
    return Response.json({ days: await getAvailability() }, { headers });
  } catch (error) {
    console.error("Availability failed:", error instanceof Error ? error.name : "unknown error");
    return Response.json({ error: "unavailable" }, { status: 503, headers });
  }
}
