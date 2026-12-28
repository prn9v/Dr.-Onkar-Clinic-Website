import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CareSteps, Panchakarma, Prakriti } from "@/components/home/care";
import { Concerns } from "@/components/home/concerns";
import { DoctorIntro } from "@/components/home/doctor-intro";
import { Hero } from "@/components/home/hero";
import { InsideClinic, PatientVideos } from "@/components/home/media";
import { FindUs, Visit } from "@/components/home/visit";
import { JsonLd } from "@/components/json-ld";
import { pageLocale } from "@/i18n/page-locale";
import { getSettings } from "@/lib/content";
import { clinicJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("meta");
  return pageMetadata({ locale, href: "/", title: t("title"), description: t("description") });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = await pageLocale(params);
  const [t, settings] = await Promise.all([getTranslations("clinic"), getSettings()]);
  return (
    <>
      <JsonLd data={clinicJsonLd(settings, locale, `${t("name")} ${t("type")}`)} />
      <Hero />
      <Concerns />
      <DoctorIntro />
      <CareSteps />
      <Panchakarma />
      <Prakriti />
      <InsideClinic />
      {/* Google reviews go here in phase 5. The section stays hidden until there are some. */}
      <PatientVideos />
      <Visit />
      <FindUs />
    </>
  );
}
