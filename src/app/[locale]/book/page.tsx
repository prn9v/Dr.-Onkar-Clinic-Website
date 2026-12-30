import type { Metadata } from "next";
import { getMessages, getTranslations } from "next-intl/server";
import { BookingForm } from "@/components/booking/booking-form";
import { Notice, PageHeader } from "@/components/page-parts";
import { PhoneFallback } from "@/components/phone-fallback";
import { Link } from "@/i18n/navigation";
import { pageLocale } from "@/i18n/page-locale";
import { isManual } from "@/lib/booking/manual";
import { isBookingReady, isTestMode } from "@/lib/booking/messaging";
import { isVideoOffered } from "@/lib/booking/video";
import { getConcerns, getDoctor, getSettings } from "@/lib/content";
import { text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

// Whether booking is set up is decided when the page is opened, not when the site is built.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/book">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("booking");
  return pageMetadata({ locale, href: "/book", title: t("metaTitle"), description: t("metaDescription"), index: isBookingReady() && !isTestMode() });
}

export default async function BookPage({ params }: PageProps<"/[locale]/book">) {
  const locale = await pageLocale(params);
  const t = await getTranslations();
  if (!isBookingReady()) {
    return (
      <PhoneFallback title={t("soon.bookTitle")} text={t("soon.bookText")}>
        <ul className="mt-10 max-w-[65ch] list-disc space-y-2 border-t border-line pt-6 pl-6"><li>{t("visit.book")}</li><li>{t("visit.reports")}</li></ul>
      </PhoneFallback>
    );
  }
  const [messages, concerns, settings, doctor] = await Promise.all([getMessages(), getConcerns(), getSettings(), getDoctor()]);
  return (
    <>
      <PageHeader title={t("booking.title")} crumbs={[{ href: "/book", label: t("booking.title") }]}>
        <p className="mt-4 text-muted">{t("visit.reports")}</p>
        {isTestMode() && <Notice className="mt-5"><p className="font-medium">{t("booking.testMode")}</p></Notice>}
      </PageHeader>
      <div className="container-page min-h-[36rem] pb-20 lg:pb-28">
        <BookingForm
          locale={locale} labels={messages.booking}
          concerns={concerns.map((c) => ({ slug: c.slug, name: text(c.name, locale) ?? c.slug }))}
          manual={isManual()}
          video={isVideoOffered(settings, doctor) ? {
            doctor: text(doctor.name, locale) ?? "",
            credentials: [doctor.qualifications ?? "", `${t("doctor.registration")}: ${[doctor.council, doctor.registrationNo].filter(Boolean).join(", ")}`],
          } : undefined}
          // A new tab, so that reading the notice does not lose the form.
          privacyLink={<p><Link href="/privacy" target="_blank" className="inline-flex min-h-12 items-center underline underline-offset-4">{t("booking.privacyLink")}</Link></p>}
        />
      </div>
    </>
  );
}
