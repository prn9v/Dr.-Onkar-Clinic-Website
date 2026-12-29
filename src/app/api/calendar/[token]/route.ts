import { getBooking } from "@/lib/booking/service";
import { getSettings } from "@/lib/content";

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escape = (value: string) => value.replace(/[\\;,]/g, "\\$&");

export async function GET(_: Request, { params }: RouteContext<"/api/calendar/[token]">) {
  const booking = await getBooking((await params).token);
  if (booking?.status !== "confirmed") return new Response("Not found", { status: 404 });
  const { address, phoneDisplay } = await getSettings();
  // No name, concern or manage link: calendars are often shared.
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Shri Vishwamitra Clinic//Booking//EN", "BEGIN:VEVENT",
    `UID:${booking.reference}@shri-vishwamitra-clinic`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(new Date(booking.startAt))}`, `DTEND:${stamp(new Date(booking.endAt))}`,
    "SUMMARY:Shri Vishwamitra Clinic", `LOCATION:${escape(booking.mode === "video" ? "Video consultation" : address.en || address.mr)}`, `DESCRIPTION:${escape(`${booking.reference}. ${phoneDisplay}`)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ];
  return new Response(lines.join("\r\n"), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="appointment.ics"', "Cache-Control": "private, no-store" },
  });
}
