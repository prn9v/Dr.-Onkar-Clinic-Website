import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { absoluteUrl, languageAlternates } from "@/lib/seo";

/** Finished pages only. Add content pages here through src/lib/content.ts, which returns cleared records only. */
const PAGES = ["/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((href) =>
    routing.locales.map((locale) => ({ url: absoluteUrl(locale, href), alternates: { languages: languageAlternates(href) } })),
  );
}
