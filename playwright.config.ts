import { defineConfig } from "@playwright/test";

/** Needs a production build first: npm run build && npm run test:e2e. With BOOKING_MODE=otp the same tests run with OTPs. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  timeout: 40_000,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100",
    // The installed Chrome, so no separate browser download is needed.
    channel: "chrome",
    viewport: { width: 360, height: 760 },
    timezoneId: "America/New_York", // times must stay in India time on any phone
  },
  // Switching on video changes the booking steps for everyone, so that test runs after the others.
  projects: [{ name: "site", testIgnore: /video/ }, { name: "video", testMatch: /video/, dependencies: ["site"] }],
  webServer: {
    command: "npx tsx scripts/demo.ts start -p 3100",
    // Empty, so that the tests never send real messages with the keys in .env.local.
    env: { DEMO_DB_PORT: "27117", WHATSAPP_ACCESS_TOKEN: "", BOOKING_MODE: process.env.BOOKING_MODE ?? "" },
    url: "http://localhost:3100/en/book",
    timeout: 60_000,
  },
});
