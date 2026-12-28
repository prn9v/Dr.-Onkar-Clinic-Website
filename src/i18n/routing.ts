import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["mr", "hi", "en"],
  defaultLocale: "mr",
  // Many local phones are set to English although the owner reads Marathi first,
  // so visitors start in Marathi and choose another language themselves.
  localeDetection: false,
  // hreflang comes from page metadata instead (src/lib/seo.ts).
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
