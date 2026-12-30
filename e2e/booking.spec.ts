import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import mongoose from "mongoose";
import { catchChats, isOtp, sendRequest } from "./whatsapp";

type Messages = typeof import("../src/messages/mr.json");
const textsOf = (locale: string) => JSON.parse(readFileSync(`src/messages/${locale}.json`, "utf8")) as Messages;

const DAY = 86_400_000;
const indiaDay = (offset: number) => new Date(Date.now() + 5.5 * 3_600_000 + offset * DAY).toISOString().slice(0, 10);
let count = 0;
const mobile = () => `97${String(Date.now() % 1e6).padStart(6, "0")}${test.info().parallelIndex}${count++ % 10}`;

/** Days with free times. The day buttons are the only ones in a list on this step. */
const openDays = (page: Page) => page.locator("main form, main ul").last().locator("button:enabled");
const times = (page: Page) => page.locator('[role="group"] button');

async function chooseConcern(page: Page, locale: string) {
  await page.goto(`/${locale}/book`);
  await page.locator("main ul button").first().click();
  await times(page).first().waitFor();
}

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  const small = await page.locator("main button:visible, main input:visible:not([type=checkbox]):not([name=website])").evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 48).map((e) => e.textContent));
  expect(small).toEqual([]);
}

async function fill(page: Page, over: { age?: string; adult?: string } = {}) {
  await page.locator("#patient-name").fill("Test Person");
  await page.locator("#patient-age").fill(over.age ?? "40");
  if (over.adult) await page.locator("#adult").fill(over.adult);
  await page.locator("#patient-mobile").fill(mobile());
}

["mr", "hi", "en"].forEach((locale, i) => {
  test(`books, moves and cancels in ${locale} at 360 px`, async ({ page }) => {
    const t = textsOf(locale);
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(`${m.text()} ${m.location().url}`); });
    const chats = await catchChats(page);
    await chooseConcern(page, locale);
    await noOverflow(page);
    await openDays(page).nth(i + 1).click();
    await times(page).nth(2).click();

    // Nothing filled in: every message shows and the first field has the focus.
    await page.locator("main form button[type=submit]").click();
    await expect(page.locator("#patient-name-error")).toHaveText(t.booking.errors.patientName);
    await expect(page.locator("#patient-mobile-error")).toBeVisible();
    await expect(page.locator("#patient-name")).toBeFocused();
    await expect(page.locator("input[name=marketing]")).not.toBeChecked();
    await noOverflow(page);

    await fill(page, { age: "12", adult: "Parent Person" });
    await sendRequest(page);

    await expect(page.locator("h1")).toHaveText(t.manage.pending);
    await expect(page.getByText(isOtp ? t.manage.pendingText : t.manage.pendingManual)).toBeVisible();
    if (!isOtp) {
      // WhatsApp opens by itself, once, and the button does the same again.
      await expect(() => expect(chats).toHaveLength(1)).toPass();
      const reference = /SV-\w{6}/.exec(await page.locator("main").innerText())![0];
      expect(chats[0]!.to).toBe("919834646594");
      expect(chats[0]!.text).toContain("Test Person");
      expect(chats[0]!.text).toContain(reference);
      await expect(page.getByRole("link", { name: t.manage.sendRequest })).toBeInViewport();
      await page.reload();
      await page.getByRole("link", { name: t.manage.sendRequest }).click();
      await expect(() => expect(chats).toHaveLength(2)).toPass();
    }
    expect(await page.title()).not.toMatch(/Test|SV-/);
    await noOverflow(page);
    const when = page.locator("main dd").first();
    const before = await when.innerText();

    await page.getByRole("button", { name: t.manage.reschedule }).click();
    // A slot of its own for each language, because the three run at the same time.
    await openDays(page).nth(6).click();
    await times(page).nth(i).click();
    await page.locator("main section > div:last-child button").first().click();
    await expect(page.getByText(t.manage.moved)).toBeVisible();
    await expect(when).not.toHaveText(before);

    await page.getByRole("button", { name: t.manage.cancel }).click();
    await page.getByRole("button", { name: t.manage.cancelYes }).click();
    await expect(page.locator("h1")).toHaveText(t.manage.cancelled);
    expect(errors).toEqual([]);
  });
});

test("the second person is offered other times and keeps what they typed", async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await catchChats(page);
  await catchChats(other);
  for (const p of [page, other]) {
    await chooseConcern(p, "en");
    await openDays(p).nth(5).click();
    await times(p).nth(4).click();
    await fill(p);
  }
  await page.locator("main form button[type=submit]").click();
  await (isOtp ? page.getByTestId("test-code") : page.getByRole("heading", { name: "Your request is with the clinic" })).waitFor();
  await other.locator("main form button[type=submit]").click();
  await expect(other.getByText("This slot was just taken.")).toBeVisible();
  await other.locator('[role="alert"] button').first().click();
  await expect(other.locator("#patient-name")).toHaveValue("Test Person");
  await sendRequest(other);
  await expect(other.locator("h1")).toHaveText("Your request is with the clinic");
});

test("the phone's back button goes one step back", async ({ page }) => {
  await chooseConcern(page, "en");
  await times(page).last().click();
  await fill(page);
  await page.goBack();
  await expect(page.locator("main h2").first()).toHaveText("Choose a date and time");
  await times(page).last().click();
  await expect(page.locator("#patient-name")).toHaveValue("Test Person");
});

test("a leave day added by the clinic disappears at once", async ({ request }) => {
  const day = indiaDay(9);
  const state = async () => {
    const { days } = (await (await request.get("/api/availability")).json()) as { days: { date: string; state: string }[] };
    return days.find((d) => d.date === day)?.state;
  };
  const sunday = new Date(day).getUTCDay() === 0;
  expect(await state()).toBe(sunday ? "closed" : "open");
  const db = await mongoose.createConnection("mongodb://127.0.0.1:27117/clinic-demo").asPromise();
  const startAt = new Date(`${day}T00:00:00+05:30`);
  await db.collection("closures").insertOne({ doctorId: null, startAt, endAt: new Date(startAt.getTime() + DAY) });
  await db.close();
  expect(await state()).toBe("closed");
});

test("the reminder job needs its secret", async ({ request }) => {
  expect((await request.get("/api/cron/reminders")).status()).toBe(401);
  const run = await request.get("/api/cron/reminders", { headers: { authorization: "Bearer demo-only" } });
  expect(run.status()).toBe(200);
});

test("a wrong booking link shows help and stays out of search", async ({ request }) => {
  const response = await request.get("/en/booking/wrong");
  expect(await response.text()).toContain("We could not find this appointment");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  expect(response.headers()["referrer-policy"]).toBe("no-referrer");
});
