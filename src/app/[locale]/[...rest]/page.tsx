import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PhoneFallback } from "@/components/phone-fallback";
import { routing } from "@/i18n/routing";
import { UPCOMING_ROUTES } from "@/lib/nav";

export const metadata: Metadata = { robots: { index: false } };


export default async function UpcomingPage({ params }: PageProps<"/[locale]/[...rest]">) {
  const { locale, rest } = await params;
  if (!hasLocale(routing.locales, locale) || !UPCOMING_ROUTES.has(`/${rest.join("/")}`)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("soon");
  return <PhoneFallback title={t("title")} text={t("text")} />;
}
