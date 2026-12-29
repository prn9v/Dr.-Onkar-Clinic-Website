import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { text } from "./localize";
import { SITE_URL } from "./site";
import type { Doctor, Settings } from "./types";

export { SITE_URL };

export const absoluteUrl = (locale: Locale, href = "/") => SITE_URL + getPathname({ locale, href });

/** hreflang links. Pass only the languages that have a real translation. */
export const languageAlternates = (href = "/", locales: readonly Locale[] = routing.locales) => ({
  ...Object.fromEntries(locales.map((locale) => [`${locale}-IN`, absoluteUrl(locale, href)])),
  "x-default": absoluteUrl(routing.defaultLocale, href),
});

interface PageMeta { locale: Locale; href: string; title: string; description: string; index?: boolean; locales?: readonly Locale[] }

export function pageMetadata({ locale, href, title, description, index = true, locales = routing.locales }: PageMeta): Metadata {
  // A page shown in Marathi because its translation is missing points search engines to the Marathi address.
  const canonical = absoluteUrl(locales.includes(locale) ? locale : routing.defaultLocale, href);
  const image = { url: `/images/social-${locale}.png`, width: 1200, height: 630 };
  return {
    title,
    description,
    alternates: { canonical, languages: languageAlternates(href, locales) },
    openGraph: { type: "website", title, description, url: canonical, locale: `${locale}_IN`, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    ...(index ? {} : { robots: { index: false } }),
  };
}

const clinicId = `${SITE_URL}/#clinic`;
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Confirmed facts only. Do not add ratings, years of experience or a list of conditions here. */
export const clinicJsonLd = (settings: Settings, locale: Locale, name: string) => ({
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  "@id": clinicId,
  name,
  url: absoluteUrl(locale),
  telephone: settings.phoneE164,
  email: settings.email,
  image: `${SITE_URL}/images/social-${locale}.png`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Janata Complex, Arni Road, Wadgaon",
    addressLocality: "Yavatmal",
    addressRegion: "Maharashtra",
    postalCode: "445002",
    addressCountry: "IN",
  },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.mapQuery)}`,
  openingHoursSpecification: settings.weeklyHours.map(({ day, open, close }) => ({
    "@type": "OpeningHoursSpecification", dayOfWeek: DAY_NAMES[day], opens: open, closes: close,
  })),
});

export const physicianJsonLd = (doctor: Doctor, settings: Settings, locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "Physician",
  name: text(doctor.name, locale),
  description: text(doctor.title, locale),
  url: absoluteUrl(locale, `/doctors/${doctor.slug}`),
  ...(doctor.photo && { image: SITE_URL + doctor.photo }),
  telephone: settings.phoneE164,
  address: text(settings.address, "en"),
  parentOrganization: { "@id": clinicId },
});

export const breadcrumbJsonLd = (locale: Locale, crumbs: { href: string; label: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(({ href, label }, i) => ({
    "@type": "ListItem", position: i + 1, name: label, item: absoluteUrl(locale, href),
  })),
});
