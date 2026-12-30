import type { Metadata } from "next";
import { CalendarPlus, Navigation, Video } from "lucide-react";
import { getMessages, getTranslations } from "next-intl/server";
import { ManageActions } from "@/components/booking/manage-actions";
import { SendRequest } from "@/components/booking/send-request";
import { PhoneFallback } from "@/components/phone-fallback";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { pageLocale } from "@/i18n/page-locale";
import { slotLabel } from "@/lib/booking/label";
import { isBookingReady } from "@/lib/booking/messaging";
import { getBooking } from "@/lib/booking/service";
import { getSettings } from "@/lib/content";
import { text } from "@/lib/localize";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/booking/[token]">): Promise<Metadata> {
  await pageLocale(params);
  // No name or reference here: titles end up in browser history and analytics.
  return { title: (await getTranslations("manage"))("title"), robots: { index: false, follow: false } };
}

/** Opening this page only reads the appointment. Changes need a button press. */
export default async function ManageBookingPage({ params }: PageProps<"/[locale]/booking/[token]">) {
  const locale = await pageLocale(params);
  const { token } = await params;
  const [t, messages, settings, booking] = await Promise.all([getTranslations(), getMessages(), getSettings(), isBookingReady() ? getBooking(token) : null]);
  if (!booking) return <PhoneFallback title={t("manage.missingTitle")} text={t("manage.missingText")} />;

  const active = booking.status === "confirmed";
  const pending = booking.status === "pending";
  const heading = { pending: "manage.pending", confirmed: "manage.confirmed", rejected: "manage.rejected", cancelled: "manage.cancelled", completed: "manage.past", no_show: "manage.past" } as const;
  const isVideo = booking.mode === "video";
  const phone = <a href={`tel:${settings.phoneE164}`} className="inline-flex min-h-12 items-center font-medium text-tulsi underline underline-offset-4">{settings.phoneDisplay}</a>;
  return (
    <div className="container-page max-w-3xl! py-12 lg:py-20">
      <h1 className="lg:text-[2.75rem]!">{t(heading[booking.status])}</h1>
      {pending && <p className="mt-5 border-l-4 border-haldi bg-sage px-5 py-4">{t(booking.requestLink ? "manage.pendingManual" : "manage.pendingText")}</p>}
      {booking.requestLink && <div className="mt-5"><SendRequest link={booking.requestLink} label={t("manage.sendRequest")} /></div>}
      {booking.status === "rejected" && <div className="mt-5"><p>{t("manage.rejectedText")}</p>{phone}</div>}
      <dl className="mt-8 border-t border-line [&_dt]:text-small [&_dt]:text-muted">
        <div className="border-b border-line py-4"><dt>{t("manage.when")}</dt><dd className="font-heading text-h3 leading-snug text-neem">{slotLabel(booking.startAt, locale)}</dd></div>
        <div className="border-b border-line py-4"><dt>{t("manage.reference")}</dt><dd className="font-bold">{booking.reference}</dd></div>
        {active && (isVideo
          ? <div className="border-b border-line py-4"><dt>{t("manage.videoTitle")}</dt><dd>{booking.videoLink ? t("booking.videoClinic") : t("manage.videoWait")}</dd><dd className="mt-2">{t("booking.videoEmergency")}</dd></div>
          : <div className="border-b border-line py-4"><dt>{t("manage.where")}</dt><dd>{text(settings.address, locale)}</dd></div>)}
        {active && <div className="border-b border-line py-4"><dt>{t(isVideo ? "visit.title" : "manage.bring")}</dt><dd>{t(isVideo ? "manage.videoBring" : "visit.reports")}</dd><dd>{t("visit.fee")}</dd></div>}
      </dl>
      {(active || pending) && (
        <>
          {active && <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {isVideo && booking.videoLink && <Button asChild><a href={booking.videoLink} target="_blank" rel="noopener noreferrer"><Video aria-hidden />{t("manage.videoJoin")}</a></Button>}
            <Button asChild variant={isVideo && booking.videoLink ? "outline" : "primary"}><a href={`/api/calendar/${token}`} download="appointment.ics"><CalendarPlus aria-hidden />{t("manage.calendar")}</a></Button>
            {!isVideo && <Button asChild variant="outline"><a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.mapQuery)}`}><Navigation aria-hidden />{t("actions.directions")}</a></Button>}
          </div>}
          <div className="mt-10 border-t border-line pt-8">
            {booking.canChange
              ? <><p className="mb-5">{t("manage.saveLink")}</p><ManageActions mode={booking.mode} token={token} locale={locale} labels={messages.manage} picker={messages.booking} unavailable={t("booking.errors.unavailable")} /></>
              : <><p>{t("manage.late")}</p>{phone}</>}
          </div>
        </>
      )}
      {!active && !pending && <div className="mt-8"><Button asChild><Link href="/book">{t("manage.again")}</Link></Button></div>}
    </div>
  );
}
