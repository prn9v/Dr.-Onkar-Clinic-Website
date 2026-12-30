import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DEMO_PASSWORD } from "../scripts/demo-users";
import { catchChats, isOtp, sendRequest } from "./whatsapp";

const LINK = "https://meet.example.com/abc-defg-hij";

test("the doctor offers video, a patient books it and staff send the link", async ({ page, browser }) => {
  const answers = await catchChats(page);
  await page.context().addCookies([{ name: "admin_lang", value: "en", domain: "localhost", path: "/admin" }]);
  await page.goto("/admin/login");
  await page.locator("#login").fill("owner");
  await page.locator("#password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today");

  await page.goto("/admin/settings");
  await page.locator("[name=video]").check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Enter the doctor's degree and registration number")).toBeVisible();
  await page.goto("/admin/doctor");
  await page.locator("#qualifications").fill("TEST DEGREE");
  await page.locator("#registrationNo").fill("TEST-NUMBER");
  for (const day of [1, 2, 3, 4, 5, 6]) await page.locator(`[name="video.${day}"]`).check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto("/admin/settings");
  await page.locator("[name=video]").check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  const patient = await (await browser.newContext({ baseURL: "http://localhost:3100", viewport: { width: 360, height: 760 } })).newPage();
  await catchChats(patient);
  const problems: string[] = [];
  patient.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  const axe = async () => expect((await new AxeBuilder({ page: patient }).analyze()).violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
  await patient.goto("/en/book");
  await patient.locator("main ul button").first().click();
  await expect(patient.getByText("TEST DEGREE")).toBeVisible();
  await expect(patient.getByText("TEST-NUMBER")).toBeVisible();
  await expect(patient.getByText("Video is not suitable for emergencies.")).toBeVisible();
  await axe();
  await patient.getByRole("button", { name: "Video consultation" }).click();
  await patient.locator('[role="group"] button').last().click();
  await patient.locator("#patient-name").fill("Video Person");
  await patient.locator("#patient-age").fill("40");
  await patient.locator("#patient-mobile").fill("9812345678");
  await patient.getByRole("button", { name: isOtp ? "Send OTP" : "Confirm on WhatsApp" }).click();
  await expect(patient.getByText("Please agree to the video consultation first.")).toBeVisible();
  await axe();
  await patient.locator("[name=videoConsent]").check();
  await sendRequest(patient);
  await expect(patient.getByRole("heading", { level: 1 })).toHaveText("Your request is with the clinic");
  await axe();
  const reference = /SV-\w{6}/.exec(await patient.locator("main").innerText())![0];
  const answer = async (button: string) => {
    await page.goto("/admin");
    const request = page.getByRole("listitem").filter({ hasText: reference }).filter({ has: page.getByRole("button", { name: /Approve|Yes/ }) });
    await request.getByRole("button", { name: button }).click();
    return request;
  };
  await expect(await answer("Approve")).toHaveCount(0);
  if (!isOtp) {
    // WhatsApp opens with the message, and it waits in the list until staff say that it was sent.
    await expect(() => expect(answers).toHaveLength(1)).toPass();
    expect(answers[0]).toMatchObject({ to: "919812345678", text: expect.stringContaining(reference) });
    const waiting = page.getByRole("listitem").filter({ hasText: reference }).filter({ has: page.getByRole("link", { name: "Open WhatsApp" }) });
    await expect(waiting).toHaveCount(1);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
    await waiting.getByRole("button", { name: "Sent" }).click();
    await expect(waiting).toHaveCount(0);
  }
  await patient.reload();
  await expect(patient.getByRole("heading", { level: 1 })).toHaveText("Your appointment is booked");
  await expect(patient.getByText("The meeting link will appear here")).toBeVisible();
  await expect(patient.getByText("Janata Complex", { exact: false }).locator("visible=true").and(patient.locator("main *"))).toHaveCount(0);
  await axe();

  const day = await patient.locator("main dd").first().innerText();
  await page.goto("/admin/bookings?view=week");
  if (!(await page.getByText("Video Person").count())) await page.getByRole("link", { name: "Later" }).click();
  await page.getByText("Video Person").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(reference);
  expect(day).toBeTruthy();
  await page.locator("#videoLink").fill(LINK);
  await page.getByRole("button", { name: "Save and send the link" }).click();
  await expect(page.locator("#videoLink")).toHaveValue(LINK);

  await expect(async () => {
    await patient.reload();
    await expect(patient.getByRole("link", { name: "Join the video call" })).toHaveAttribute("href", LINK, { timeout: 500 });
  }).toPass();
  await patient.getByRole("button", { name: "Change the time" }).click();
  await patient.locator('[role="group"] button').first().click();
  await patient.locator("main section > div:last-child button").first().click();
  await expect(patient.getByText("Your request for the new time has been sent to the clinic.")).toBeVisible();
  await expect(patient.getByRole("link", { name: "Join the video call" })).toHaveCount(0);

  const request = await answer("Reject");
  await expect(request.getByText("the doctor is not available").or(request.getByText("The patient gets a message"))).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await request.getByRole("button", { name: "Yes" }).click();
  await expect(request).toHaveCount(0);
  if (!isOtp) await expect(() => expect(answers.at(-1)!.text).toContain("the doctor is not available")).toPass();
  await patient.reload();
  await expect(patient.getByRole("heading", { level: 1 })).toHaveText("The clinic could not accept this appointment");
  await axe();
  expect(problems).toEqual([]);

  await patient.goto("/en/doctors/dr-onkar-kondolikar");
  await expect(patient.getByText("Monday, Tuesday, Wednesday")).toBeVisible();
});
