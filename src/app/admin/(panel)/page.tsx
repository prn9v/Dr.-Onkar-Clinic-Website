import Link from "next/link";
import { resendMessage, settleMessage } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { BookingList, concernLabel, ContactLinks, Decision, isOff, MessagesToSend, Note, Section } from "@/components/admin/parts";
import { failedMessages, listBookings, messagesToSend, missingVideoLinks, pendingBookings } from "@/lib/admin/appointments";
import { listContent } from "@/lib/admin/content";
import { CONTENT_TYPES } from "@/lib/admin/content-fields";
import { listEnquiries } from "@/lib/admin/enquiries";
import { adminPage } from "@/lib/admin/page";
import { can } from "@/lib/admin/roles";
import { slotLabel } from "@/lib/booking/label";
import { isManual } from "@/lib/booking/manual";
import { isBookingReady, isTestMode } from "@/lib/booking/messaging";
import { getDoctor } from "@/lib/content";
import { formatDate, indiaDate } from "@/lib/time";

export default async function TodayPage() {
  const { actor, lang, t } = await adminPage("bookings");
  const today = indiaDate(new Date());
  const [toSend, requests, bookings, noLink, failed, enquiries, doctor, ...lists] = await Promise.all([
    messagesToSend(actor), pendingBookings(actor), listBookings(actor, today), missingVideoLinks(actor), failedMessages(actor), listEnquiries(actor, "new"), getDoctor(), ...CONTENT_TYPES.map(listContent),
  ]);
  const drafts = lists.flatMap((list, i) => list.filter((item) => item.draft && item.legalStatus !== "hold").map((item) => ({ item, href: `/admin/content/${CONTENT_TYPES[i]}/${item.slug}` })));
  const toApprove = drafts.filter(({ item }) => !item.draft?.approvedAt);
  const toPublish = drafts.filter(({ item }) => item.draft?.approvedAt);
  const links = (list: typeof drafts) => <ul>{list.map(({ item, href }) => <li key={href}><Link href={href} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">{item.draft?.form.texts.name?.[lang] || item.name.mr}</Link></li>)}</ul>;
  return (
    <>
      <h1>{t.today}</h1>
      <p className="text-muted">{formatDate(today, lang)}</p>
      <div className="mt-5 space-y-3">
        {!isBookingReady() ? <Note urgent>{t.bookingOff}</Note> : isTestMode() && <Note>{t.mocked}</Note>}
        {can(actor, "publish") && !(doctor.registrationNo && doctor.qualifications) && <Note><Link href="/admin/doctor" className="underline underline-offset-4">{t.noRegistration}</Link></Note>}
      </div>
      <AutoRefresh />
      <MessagesToSend messages={toSend} t={t} />
      {requests.length > 0 && (
        <Section title={t.requests} count={requests.length}>
          {isManual() && <div className="mb-4"><Note>{t.notChecked}</Note></div>}
          <ul className="space-y-4">
            {requests.map((b) => (
              <li key={b._id.toString()} className="rounded-card border-2 border-haldi p-4">
                <p className="font-bold">{slotLabel(b.startAt.toISOString(), lang)}</p>
                <p><Link href={`/admin/bookings/${b._id.toString()}`} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">{b.patient?.name} ({b.patient?.age})</Link></p>
                <p className="text-base text-muted">{b.mode === "video" && `${t.modeVideo}, `}{concernLabel(b, lang, t)}, {b.reference}</p>
                {b.patient && <ContactLinks mobile={b.patient.mobileE164} t={t} />}
                <div className="mt-2"><Decision booking={b} t={t} /></div>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {failed.length > 0 && (
        <Section title={t.failed} count={failed.length}>
          <ul className="space-y-4">
            {failed.map(({ id, kind, booking }) => (
              <li key={id} className="rounded-card border-2 border-brick p-4">
                <p><strong>{booking.patient?.name}</strong>, {t.messageKinds[kind]}, {booking.reference}</p>
                {booking.patient && <ContactLinks mobile={booking.patient.mobileE164} t={t} />}
                <div className="mt-2 flex flex-wrap gap-3"><ActionButton action={resendMessage.bind(null, id)} label={t.sendAgain} labels={t} /><ActionButton action={settleMessage.bind(null, id)} label={t.handled} labels={t} /></div>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {noLink.length > 0 && <Section title={t.videoLinks} count={noLink.length}><BookingList bookings={noLink} lang={lang} t={t} /></Section>}
      <Section title={t.todayBookings} count={bookings.filter((b) => !isOff(b)).length}>
        <BookingList bookings={bookings} lang={lang} t={t} />
        <p className="mt-4"><Link href="/admin/bookings/new" className="inline-flex min-h-12 items-center font-medium text-tulsi underline underline-offset-4">{t.addBooking}</Link></p>
      </Section>
      <Section title={t.newEnquiries} count={enquiries.length}>
        {enquiries.length ? <Link href="/admin/enquiries" className="inline-flex min-h-12 items-center font-medium text-tulsi underline underline-offset-4">{t.open}</Link> : <p className="text-muted">{t.none}</p>}
      </Section>
      {can(actor, "publish") && toApprove.length > 0 && <Section title={t.toApprove} count={toApprove.length}>{links(toApprove)}</Section>}
      {can(actor, "publish") && toPublish.length > 0 && <Section title={t.toPublish} count={toPublish.length}>{links(toPublish)}</Section>}
    </>
  );
}
