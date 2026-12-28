import { deleteAbandonedHolds, sendReminders } from "@/lib/booking/reminders";
import { isBookingReady } from "@/lib/booking/messaging";
import { safeEqual } from "@/lib/crypto";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Called once a day at 10:00 in India, see vercel.json. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !safeEqual(request.headers.get("authorization") ?? "", `Bearer ${secret}`)) return new Response("Unauthorized", { status: 401 });
  if (!isBookingReady()) return Response.json({ error: "Booking is not set up" }, { status: 503 });
  const reminders = await sendReminders();
  return Response.json({ reminders, deletedHolds: await deleteAbandonedHolds() });
}
