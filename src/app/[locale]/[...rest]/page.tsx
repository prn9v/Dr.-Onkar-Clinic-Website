import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { routing } from "@/i18n/routing";
import { getConcerns, getSettings } from "@/lib/content";
import { UPCOMING_ROUTES } from "@/lib/nav";

export const metadata: Metadata = { robots: { index: false } };

async function isUpcoming(rest: string[]) {
  if (UPCOMING_ROUTES.has(`/${rest.join("/")}`)) return true;
  // Checked against public records only, so a held condition's address is a plain 404.
  return rest.length === 2 && rest[0] === "concerns" && (await getConcerns()).some((c) => c.slug === rest[1]);
}

export default async function UpcomingPage({ params }: PageProps<"/[locale]/[...rest]">) {
  const { locale, rest } = await params;
  if (!hasLocale(routing.locales, locale) || !(await isUpcoming(rest))) notFound();
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([getTranslations(), getSettings()]);
  const booking = rest[0] === "book";
  return (
    <section className="container-page section-space min-h-[60vh]">
      <h1>{t(booking ? "soon.bookTitle" : "soon.title")}</h1>
      <p className="mt-5">{t(booking ? "soon.bookText" : "soon.text")}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild><a href={`tel:${settings.phoneE164}`}><Phone aria-hidden />{settings.phoneDisplay}</a></Button>
        <Button asChild variant="outline"><a href={settings.whatsappUrl}><MessageCircle aria-hidden />{t("actions.whatsapp")}</a></Button>
      </div>
      {booking && (
        <ul className="mt-10 max-w-[65ch] list-disc space-y-2 border-t border-line pt-6 pl-6">
          <li>{t("visit.book")}</li>
          <li>{t("visit.reports")}</li>
        </ul>
      )}
    </section>
  );
}
