export const NAV_LINKS = [
  { key: "treatments", href: "/treatments" },
  { key: "concerns", href: "/concerns" },
  { key: "doctor", href: "/doctors/dr-onkar-kondolikar" },
  { key: "packages", href: "/packages" },
  { key: "contact", href: "/contact" },
] as const;

/**
 * Routes from the brief that a later phase will build. They show a "being prepared" page
 * with the phone and WhatsApp buttons. Remove each one when its real page is added.
 */
export const UPCOMING_ROUTES: ReadonlySet<string> = new Set([
  ...NAV_LINKS.map((link) => link.href), "/prakriti", "/book", "/clinic", "/blog", "/privacy", "/terms",
]);
