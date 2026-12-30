import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelBooking, markBooking, moveBooking, saveVideoLink } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/action-button";
import { ActionForm } from "@/components/admin/action-form";
import { concernLabel, ContactLinks, Decision, Input, MessagesToSend, Note, shownStatus } from "@/components/admin/parts";
import { TimeField } from "@/components/admin/time-field";
import { findBooking, messagesToSend } from "@/lib/admin/appointments";
import { adminPage } from "@/lib/admin/page";
import { pickerLabels } from "@/lib/admin/picker-labels";
import { isManual } from "@/lib/booking/manual";
import { slotLabel } from "@/lib/booking/label";
import { indiaDate } from "@/lib/time";

export default async function BookingPage({ params }: PageProps<"/admin/bookings/[id]">) {
  const { actor, lang, t } = await adminPage("bookings");
  const booking = await findBooking(actor, (await params).id);
  if (!booking) notFound();
  const id = booking._id.toString();
  const toSend = await messagesToSend(actor, id);
  const { patient } = booking;
  const begun = booking.startAt <= new Date();
  const status = shownStatus(booking);
  const rows: [string, React.ReactNode][] = [
    [t.pickTime, slotLabel(booking.startAt.toISOString(), lang)], [t.status, t[status]], [t.mode, booking.mode === "video" && t.modeVideo], [t.reference, booking.reference],
    [t.patient, `${patient?.name ?? ""} (${t.age} ${patient?.age ?? ""})`], [t.mobile, patient && <ContactLinks mobile={patient.mobileE164} t={t} />],
    [t.concern, concernLabel(booking, lang, t)], [t.adult, booking.accompanyingAdult], [t.bookedBy, [booking.bookedBy, t[booking.source ?? "website"]].filter(Boolean).join(", ")],
  ];
  return (
    <>
      <Link href={`/admin/bookings?date=${indiaDate(booking.startAt)}`} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">← {t.bookings}</Link>
      <h1>{booking.reference}</h1>
      <dl className="mt-5 max-w-2xl divide-y divide-line border-y border-line">
        {rows.filter(([, value]) => value).map(([label, value]) => <div key={label} className="grid py-3 sm:grid-cols-[14rem_1fr]"><dt className="text-muted">{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <MessagesToSend messages={toSend} t={t} />
      {status === "pending" && <div className="mt-6 space-y-4">{isManual() && <Note>{t.notChecked}</Note>}<Decision booking={booking} t={t} /></div>}
      {status === "confirmed" && booking.mode === "video" && (
        <ActionForm key={booking.videoLink} action={saveVideoLink.bind(null, id)} labels={t} submit={t.saveLink} className="mt-6 max-w-2xl rounded-card border border-line p-5">
          <Input label={t.meetingLink} name="videoLink" type="url" pattern="https://.*" placeholder="https://" defaultValue={booking.videoLink} />
          <p className="text-base text-muted">{t.meetingHelp}</p>
        </ActionForm>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        {status === "confirmed" && begun && <><ActionButton action={markBooking.bind(null, id, "completed")} label={t.markCompleted} labels={t} variant="primary" /><ActionButton action={markBooking.bind(null, id, "no_show")} label={t.markNoShow} labels={t} /></>}
        {(status === "completed" || status === "no_show") && <ActionButton action={markBooking.bind(null, id, "confirmed")} label={t.undo} labels={t} />}
        {status === "confirmed" && <ActionButton action={cancelBooking.bind(null, id)} label={t.cancelBooking} ask={`${t.sure} ${isManual() ? t.cancelNoteManual : t.cancelNote}`} danger labels={t} />}
      </div>
      {status === "confirmed" && (
        <details className="mt-8 max-w-2xl border-t border-line pt-4">
          <summary className="min-h-12 cursor-pointer py-2 font-medium">{t.move}</summary>
          <ActionForm key={booking.startAt.toISOString()} action={moveBooking.bind(null, id)} labels={t} submit={t.moveTo} className="mt-3"><TimeField lang={lang} chosen={t.chosen} picker={pickerLabels(lang)} mode={booking.mode} /></ActionForm>
        </details>
      )}
    </>
  );
}
