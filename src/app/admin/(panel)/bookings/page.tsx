import Link from "next/link";
import { BookingList, Input } from "@/components/admin/parts";
import { Button } from "@/components/ui/button";
import { listBookings } from "@/lib/admin/appointments";
import { adminPage } from "@/lib/admin/page";
import { addDays, formatDate, indiaDate, weekday } from "@/lib/time";

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  const { actor, lang, t } = await adminPage("bookings");
  const query = await searchParams;
  const today = indiaDate(new Date());
  const asked = String(query.date ?? "");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) ? asked : today;
  const week = query.view === "week";
  const start = week ? addDays(date, -((weekday(date) + 6) % 7)) : date;
  const days = week ? 7 : 1;
  const bookings = await listBookings(actor, start, days);
  const link = (to: string, view: boolean) => `/admin/bookings?date=${to}${view ? "&view=week" : ""}`;
  const style = "inline-flex min-h-12 items-center rounded-control border border-line px-4 aria-[current=page]:border-tulsi aria-[current=page]:bg-sage aria-[current=page]:font-bold";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4"><h1>{t.bookings}</h1><Button asChild><Link href="/admin/bookings/new">{t.addBooking}</Link></Button></div>
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <Link href={link(date, false)} aria-current={week ? undefined : "page"} className={style}>{t.day}</Link>
        <Link href={link(date, true)} aria-current={week ? "page" : undefined} className={style}>{t.week}</Link>
        <Link href={link(addDays(start, -days), week)} className={style}>← {t.earlier}</Link>
        <Link href={link(addDays(start, days), week)} className={style}>{t.later} →</Link>
        <form className="flex items-end gap-2">
          {week && <input type="hidden" name="view" value="week" />}
          <Input label={t.goTo} name="date" type="date" key={date} defaultValue={date} required />
          <Button variant="outline">{t.show}</Button>
        </form>
      </div>
      {Array.from({ length: days }, (_, i) => addDays(start, i)).map((day) => (
        <section key={day} className="mt-8">
          <h2 className="mb-3 text-h3!">{formatDate(day, lang)}{day === today && ` (${t.today})`}</h2>
          <BookingList bookings={bookings.filter((b) => indiaDate(b.startAt) === day)} lang={lang} t={t} />
        </section>
      ))}
    </>
  );
}
