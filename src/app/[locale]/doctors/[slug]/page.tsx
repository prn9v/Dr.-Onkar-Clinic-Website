import type { Metadata } from "next";
import { CalendarCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Notice, PageHeader } from "@/components/page-parts";
import { StarFrame } from "@/components/star";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { pageLocale } from "@/i18n/page-locale";
import { videoDaysOf } from "@/lib/booking/video";
import { getDoctor, getSettings } from "@/lib/content";
import { formatHours } from "@/lib/hours";
import { text } from "@/lib/localize";
import { pageMetadata, physicianJsonLd } from "@/lib/seo";

/** 4 January 2026 is a Sunday. */
const dayName = (day: number, locale: Locale) => new Intl.DateTimeFormat(`${locale}-IN`, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 4 + day)));

type Props = PageProps<"/[locale]/doctors/[slug]">;

export const generateStaticParams = async () => [{ slug: (await getDoctor()).slug }];

async function findDoctor({ params }: Props) {
  const locale = await pageLocale(params);
  const [{ slug }, doctor] = await Promise.all([params, getDoctor()]);
  if (doctor.slug !== slug) notFound();
  return { locale, doctor };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, doctor } = await findDoctor(props);
  const t = await getTranslations("doctorPage");
  return pageMetadata({ locale, href: `/doctors/${doctor.slug}`, title: t("metaTitle"), description: t("metaDescription") });
}

export default async function DoctorPage(props: Props) {
  const { locale, doctor } = await findDoctor(props);
  const [t, settings] = await Promise.all([getTranslations(), getSettings()]);
  const hours = settings.weeklyHours[0];
  // A row appears only after the clinic has confirmed the fact.
  const facts = [
    [t("doctor.qualifications"), doctor.qualifications],
    [t("doctor.registration"), doctor.registrationNo && [doctor.council, doctor.registrationNo].filter(Boolean).join(", ")],
    [t("doctorPage.experience"), text(doctor.experienceText, locale)],
    [t("doctor.languages"), doctor.languages?.join(", ")],
    [t("doctorPage.timings"), hours && `${t("hours.days")}, ${formatHours(hours, locale)}`],
    [t("doctorPage.video"), videoDaysOf(settings, doctor).map((day) => dayName(day, locale)).join(", ")],
    [t("doctor.fee"), doctor.fee && `₹${doctor.fee}`],
  ].filter(([, value]) => value);
  const incomplete = !doctor.qualifications || !doctor.registrationNo;
  return (
    <>
      <JsonLd data={physicianJsonLd(doctor, settings, locale)} />
      <PageHeader title={text(doctor.name, locale) ?? ""} lead={text(doctor.title, locale)} crumbs={[{ href: `/doctors/${doctor.slug}`, label: text(doctor.name, locale) ?? "" }]} />
      <div className="container-page grid gap-12 pb-20 lg:grid-cols-[22rem_1fr] lg:gap-20 lg:pb-28">
        <div className="mx-auto w-full max-w-80 lg:max-w-none">
          <StarFrame id="doctor-star">
            {doctor.photo && <Image src={doctor.photo} alt={t("hero.photoAlt")} width={560} height={560} preload sizes="352px" className="size-full object-cover" />}
          </StarFrame>
          <Button asChild className="mt-8 w-full"><Link href="/book"><CalendarCheck aria-hidden />{t("actions.book")}</Link></Button>
        </div>
        <div className="space-y-12">
          <section>
            <h2>{t("doctorPage.approach")}</h2>
            <p className="mt-4">{t("doctor.intro")}</p>
            <p className="mt-4">{t("care.steps.assess.text")}</p>
            <p className="mt-4 text-muted">{t("doctor.background")}</p>
          </section>
          <section>
            <h2>{t("doctorPage.details")}</h2>
            <dl className="mt-4 border-t border-line">
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-x-8 border-b border-line py-3 sm:grid-cols-[1fr_2fr]"><dt className="text-muted">{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            {incomplete && process.env.NODE_ENV === "development" && <Notice className="mt-5"><p>{t("doctorPage.missing")}</p></Notice>}
          </section>
          <p>{t("visit.book")} {t("visit.reports")}</p>
        </div>
      </div>
    </>
  );
}
