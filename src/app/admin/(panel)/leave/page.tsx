import { addLeave, removeLeave, saveHours } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/action-button";
import { ActionForm } from "@/components/admin/action-form";
import { Input, Note, Section } from "@/components/admin/parts";
import { adminPage } from "@/lib/admin/page";
import { can } from "@/lib/admin/roles";
import { listClosures } from "@/lib/admin/schedule";
import { slotMinutesOn } from "@/lib/booking/slots";
import { getSettings } from "@/lib/content";
import { formatHours, formatTime } from "@/lib/hours";
import { addDays, formatDate, indiaDate, indiaTime } from "@/lib/time";

export default async function LeavePage() {
  const { actor, lang, t } = await adminPage("bookings");
  const [closures, { weeklyHours, booking }] = await Promise.all([listClosures(actor), getSettings()]);
  const today = indiaDate(new Date());
  const owner = can(actor, "manage");
  const pending = booking.nextSlotLength && booking.nextSlotLength.from > today ? booking.nextSlotLength : undefined;
  const order = [1, 2, 3, 4, 5, 6, 0];
  const label = (startAt: Date, endAt: Date) => {
    const from = indiaDate(startAt);
    if (indiaTime(startAt) !== "00:00" || indiaTime(endAt) !== "00:00") return `${formatDate(from, lang)}, ${formatTime(indiaTime(startAt), lang)} - ${formatTime(indiaTime(endAt), lang)}`;
    const last = addDays(indiaDate(endAt), -1);
    return last === from ? formatDate(from, lang) : `${formatDate(from, lang)} - ${formatDate(last, lang)}`;
  };
  return (
    <>
      <h1>{t.leave}</h1>
      <Section title={t.addLeave} className="mt-6">
        <ActionForm action={addLeave} labels={t} clear className="max-w-2xl">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label={t.from} name="from" type="date" min={today} required /><Input label={t.to} name="to" type="date" min={today} />
            <Input label={t.startTime} name="start" type="time" step={300} /><Input label={t.endTime} name="end" type="time" step={300} />
          </div>
          <Input label={t.leaveReason} name="reason" maxLength={120} />
        </ActionForm>
      </Section>
      <Section title={t.upcoming} count={closures.length}>
        <ul className="divide-y divide-line border-y border-line empty:hidden">
          {closures.map((c) => <li key={c._id.toString()} className="flex flex-wrap items-center justify-between gap-3 py-3"><p>{label(c.startAt, c.endAt)}{c.reason && <span className="block text-base text-muted">{c.reason}</span>}</p><ActionButton action={removeLeave.bind(null, c._id.toString())} label={t.remove} ask={t.sure} labels={t} /></li>)}
        </ul>
      </Section>
      <Section title={t.hours}>
        {!owner ? (
          <>
            <ul className="mb-4">{order.map((day) => { const h = weeklyHours.find((x) => x.day === day); return <li key={day}>{t.weekdays[day]}: {h ? formatHours(h, lang) : t.closed}</li>; })}</ul>
            <Note>{t.ownerOnly}</Note>
          </>
        ) : (
          <ActionForm action={saveHours} labels={t}>
            <p>{t.hoursHelp}</p>
            {order.map((day) => {
              const h = weeklyHours.find((x) => x.day === day);
              const b = booking.breaks.find((x) => x.day === day);
              return (
                <fieldset key={day} className="border-t border-line pt-3">
                  <legend className="float-left mb-1 w-full font-medium">{t.weekdays[day]}</legend>
                  <div className="grid clear-both grid-cols-2 gap-3 sm:grid-cols-4">
                    <Input label={t.opens} name={`hours.${day}.open`} type="time" step={300} defaultValue={h?.open} /><Input label={t.closes} name={`hours.${day}.close`} type="time" step={300} defaultValue={h?.close} />
                    <Input label={t.breakStart} name={`break.${day}.open`} type="time" step={300} defaultValue={b?.open} /><Input label={t.breakEnd} name={`break.${day}.close`} type="time" step={300} defaultValue={b?.close} />
                  </div>
                </fieldset>
              );
            })}
            <h3 className="pt-4">{t.rules}</h3>
            {pending && <Note>{t.pendingSlot} {pending.minutes} min, {formatDate(pending.from, lang)}</Note>}
            <div className="grid items-end gap-5 sm:grid-cols-2">
              <Input label={t.slotMinutes} name="slotMinutes" type="number" min={10} max={120} step={5} required defaultValue={pending?.minutes ?? slotMinutesOn(booking, today)} />
              <Input label={t.slotFrom} name="slotFrom" type="date" min={today} />
              <Input label={t.notice} name="minNoticeHours" type="number" min={0} max={72} required defaultValue={booking.minNoticeHours} />
              <Input label={t.daysAhead} name="daysAhead" type="number" min={1} max={60} required defaultValue={booking.daysAhead} />
              <Input label={t.cutoff} name="changeCutoffHours" type="number" min={0} max={72} required defaultValue={booking.changeCutoffHours} />
            </div>
          </ActionForm>
        )}
      </Section>
    </>
  );
}
