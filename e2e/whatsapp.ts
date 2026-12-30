import type { Page } from "@playwright/test";

/** "otp" when the tests run against the WhatsApp Cloud API mode. */
export const isOtp = process.env.BOOKING_MODE === "otp";

/** Keeps the browser away from the real WhatsApp and collects the chats that the site opens. */
export async function catchChats(page: Page) {
  const chats: { to: string; text: string }[] = [];
  await page.context().route("https://wa.me/**", async (route) => {
    const url = new URL(route.request().url());
    chats.push({ to: url.pathname.slice(1), text: url.searchParams.get("text") ?? "" });
    await route.fulfill({ status: 204 }); // the page stays where it is
  });
  return chats;
}

/** The end of the booking form, in either mode. */
export async function sendRequest(page: Page) {
  await page.locator("main form button[type=submit]").click();
  if (!isOtp) return;
  await page.locator("#otp").fill(/\d{6}/.exec(await page.getByTestId("test-code").innerText())![0]);
  await page.locator("main form button[type=submit]").click();
}
