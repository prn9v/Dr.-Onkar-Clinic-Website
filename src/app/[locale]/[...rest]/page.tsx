import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

/** Any other address shows the "not found" page in the visitor's own language. */
export default async function UnknownPage({ params }: PageProps<"/[locale]/[...rest]">) {
  const { locale } = await params;
  if (hasLocale(routing.locales, locale)) setRequestLocale(locale);
  notFound();
}
