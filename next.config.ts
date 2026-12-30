import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const securityHeaders = [
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** Looked up here, because a hosted page cannot see the public folder when it is made again later. */
const clinicPhotos = readdirSync(join(import.meta.dirname, "public/images/clinic")).filter((name) => /^(panchakarma|reception|consulting)\.(jpe?g|png|webp)$/.test(name));

const nextConfig: NextConfig = {
  env: { CLINIC_PHOTOS: clinicPhotos.join() },
  poweredByHeader: false,
  // Without this, Next.js can pick up a lockfile in a parent folder as the root.
  turbopack: { root: import.meta.dirname },
  // The demo and the browser tests use a throwaway database, so their pages must not stay in the build.
  experimental: { isrFlushToDisk: process.env.BOOKING_DEMO !== "true" },
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    { source: "/admin/:path*", headers: [{ key: "Referrer-Policy", value: "same-origin" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
    // The address of a booking is its key, so it must not reach other sites or search engines.
    {
      source: "/:locale/booking/:path*",
      headers: [{ key: "Referrer-Policy", value: "no-referrer" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }],
    },
  ],
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
