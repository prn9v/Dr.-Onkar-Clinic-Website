import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { getConcerns, getDoctor, getPackages, getPosts, getTreatments } from "@/lib/content";
import { isTranslated } from "@/lib/localize";
import { absoluteUrl, languageAlternates } from "@/lib/seo";
import type { Translated } from "@/lib/types";

export const revalidate = 300;

const PAGES = ["/", "/treatments", "/concerns", "/packages", "/prakriti", "/clinic", "/contact"];

/** Content comes from the cleared lists only. A language is left out when a page has no translation in it. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [concerns, treatments, packages, doctor, posts] = await Promise.all([getConcerns(), getTreatments(), getPackages(), getDoctor(), getPosts()]);
  const item = (href: string, value?: Translated<unknown>) => ({ href, locales: routing.locales.filter((l) => isTranslated(value, l)) });
  const entries: { href: string; locales: readonly Locale[] }[] = [
    ...PAGES.map((href) => ({ href, locales: routing.locales })),
    { href: `/doctors/${doctor.slug}`, locales: routing.locales },
    ...concerns.map((c) => item(`/concerns/${c.slug}`, c.detail)),
    ...treatments.map((c) => item(`/treatments/${c.slug}`, c.whoShouldAvoid)),
    ...packages.map((c) => item(`/packages/${c.slug}`, c.whoShouldAvoid)),
    ...(posts.length ? [{ href: "/blog", locales: routing.locales }] : []),
    ...posts.map((c) => item(`/blog/${c.slug}`, c.body)),
  ];
  return entries.flatMap(({ href, locales }) =>
    locales.map((locale) => ({ url: absoluteUrl(locale, href), alternates: { languages: languageAlternates(href, locales) } })),
  );
}
