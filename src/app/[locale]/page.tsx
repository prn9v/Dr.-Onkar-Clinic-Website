import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CareSteps, Panchakarma, Prakriti } from "@/components/home/care";
import { Concerns } from "@/components/home/concerns";
import { DoctorIntro } from "@/components/home/doctor-intro";
import { Hero } from "@/components/home/hero";
import { InsideClinic, PatientVideos } from "@/components/home/media";
import { FindUs, Visit } from "@/components/home/visit";
import { routing } from "@/i18n/routing";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return hasLocale(routing.locales, locale) ? { alternates: alternates(locale) } : {};
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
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
