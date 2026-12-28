import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const absoluteUrl = (locale: Locale, href = "/") => SITE_URL + getPathname({ locale, href });

export const languageAlternates = (href = "/") => ({
  ...Object.fromEntries(routing.locales.map((locale) => [`${locale}-IN`, absoluteUrl(locale, href)])),
  "x-default": absoluteUrl(routing.defaultLocale, href),
});

export const alternates = (locale: Locale, href = "/"): Metadata["alternates"] => ({
  canonical: absoluteUrl(locale, href),
  languages: languageAlternates(href),
});
