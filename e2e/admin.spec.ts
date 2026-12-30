import { expect, test, type Page } from "@playwright/test";
import { DEMO_PASSWORD } from "../scripts/demo-users";
import { catchChats } from "./whatsapp";

test.describe.configure({ mode: "serial" }); // the tests share the clinic's one calendar and one set of pages

async function signIn(page: Page, login: string) {
  await page.context().addCookies([{ name: "admin_lang", value: "en", domain: "localhost", path: "/admin" }]);
  await page.goto("/admin/login");
  await page.locator("#login").fill(login);
  await page.locator("#password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
}
const signedIn = async (page: Page, login: string) => { await signIn(page, login); await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today"); };

test("sends visitors to the login and refuses a wrong password", async ({ page, request }) => {
  for (const path of ["/admin", "/admin/users", "/admin/bookings", "/admin/preview/concerns/diabetes"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
  }
  await page.locator("#login").fill("owner");
  await page.locator("#password").fill("wrong-password");
  await page.locator("main button[type=submit]").click();
  await expect(page.getByText("लॉगिन नाव किंवा पासवर्ड बरोबर नाही.")).toBeVisible();
  expect((await request.get("/api/admin/availability")).status()).toBe(403);
  expect((await request.post("/api/admin/photo", { headers: { "sec-fetch-site": "same-origin" } })).status()).toBe(401);
  const head = await request.get("/admin/login");
  expect(head.headers()["x-robots-tag"]).toContain("noindex");
  expect(head.headers()["cache-control"]).toContain("no-store");
});

test("reception works on a 360 px phone, and sees no owner pages", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await signedIn(page, "reception");
  for (const path of ["/admin", "/admin/menu", "/admin/bookings", "/admin/bookings?view=week", "/admin/bookings/new", "/admin/enquiries", "/admin/leave", "/admin/content/concerns", "/admin/content/concerns/skin", "/admin/content/packages/sample-3-days", "/admin/password"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBe(0);
    const small = await page.locator("main button:visible, main input:visible:not([type=checkbox]), main select:visible").evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 48).map((e) => e.outerHTML.slice(0, 80)));
    expect(small, path).toEqual([]);
  }
  for (const path of ["/admin/users", "/admin/settings", "/admin/log", "/admin/doctor"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin$/);
  }
  await page.goto("/admin/content/concerns/skin");
  await expect(page.getByRole("button", { name: "Save draft" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve this text" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Take off the site" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("reception adds a phone booking, moves it and cancels it", async ({ page }) => {
  await catchChats(page);
  await signedIn(page, "reception");
  await page.goto("/admin/bookings/new");
  await page.getByLabel("Patient's name").fill("Phone Person");
  await page.getByLabel("Age", { exact: true }).fill("50");
  await page.getByLabel("Mobile number").fill("9876501234");
  await page.locator("main ul button:enabled").last().click();
  await page.locator('[role="group"] button').last().click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^SV-/);
  const time = page.locator("main dd").first();
  const before = await time.innerText();
  await page.getByText("Change the time").click();
  await page.locator('[role="group"] button').first().click();
  await page.getByRole("button", { name: "Move to this time" }).click();
  await expect(time).not.toHaveText(before);
  await page.getByRole("button", { name: "Cancel the booking" }).click();
  await page.getByRole("button", { name: "Yes" }).click();
  await expect(page.locator("main dd").nth(1)).toHaveText("Cancelled");
});

test("a treatment goes from draft to the public site, and off again", async ({ browser }) => {
  const [doctor, owner, visitor] = await Promise.all([1, 2, 3].map(async () => (await browser.newContext({ baseURL: "http://localhost:3100" })).newPage())) as [Page, Page, Page];
  expect((await visitor.goto("/mr/treatments/shirodhara"))?.status()).toBe(404);
  await signedIn(doctor, "doctor");
  await doctor.goto("/admin/content/treatments/shirodhara");
  await doctor.locator('[id="whoShouldAvoid.mr"]').fill("चाचणी मजकूर");
  await doctor.getByRole("button", { name: "English" }).click();
  await doctor.locator('[id="about.en"]').fill("Guaranteed calm");
  await doctor.getByRole("button", { name: "Save draft" }).click();
  await expect(doctor.getByText("The claim checker found these words in the saved text:")).toBeVisible();
  await doctor.getByRole("button", { name: "Approve this text" }).click();
  await doctor.locator("#reason").fill("Only a test of the reason field");
  await doctor.getByRole("button", { name: "Approve this text" }).click();
  await expect(doctor.getByText("Approved by Demo Doctor")).toBeVisible();

  const preview = await doctor.goto("/admin/preview/treatments/shirodhara?lang=mr");
  expect(preview?.status()).toBe(200);
  await expect(doctor.getByText("चाचणी मजकूर")).toBeVisible();
  expect((await visitor.goto("/mr/treatments/shirodhara"))?.status()).toBe(404);

  await signedIn(owner, "owner");
  await owner.goto("/admin/content/treatments/shirodhara");
  await owner.getByRole("button", { name: "Publish" }).click();
  await owner.getByRole("button", { name: "Yes" }).click();
  await expect(owner.getByText("On the site", { exact: true })).toBeVisible();
  expect((await visitor.goto("/mr/treatments/shirodhara"))?.status()).toBe(200);
  await expect(visitor.getByText("चाचणी मजकूर")).toBeVisible();

  await owner.getByRole("button", { name: "Take off the site" }).click();
  await owner.getByRole("button", { name: "Yes" }).click();
  await expect(owner.getByText("Not on the site")).toBeVisible();
  expect((await visitor.goto("/mr/treatments/shirodhara"))?.status()).toBe(404);
  await owner.goto("/admin/log");
  await expect(owner.getByText("Demo Doctor").first()).toBeVisible();
  await expect(owner.getByText("Only a test of the reason field")).toBeVisible();
});

test("every kind of page has a preview, and all owner pages open", async ({ page }) => {
  await signedIn(page, "owner");
  for (const path of ["treatments/basti", "concerns/skin", "packages/sample-7-days"]) for (const lang of ["mr", "hi", "en"]) {
    expect((await page.goto(`/admin/preview/${path}?lang=${lang}`))?.status(), path + lang).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
  }
  await page.goto("/admin/content/posts");
  await page.getByLabel("Name in Marathi").fill("चाचणी लेख");
  await page.getByLabel("Name in English").fill("Test post");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page).toHaveURL(/posts\/test-post$/);
  expect((await page.goto("/admin/preview/posts/test-post"))?.status()).toBe(200);
  for (const path of ["doctor", "reviews", "settings", "users", "log", "leave"]) {
    expect((await page.goto(`/admin/${path}`))?.status(), path).toBe(200);
    await expect(page).toHaveURL(new RegExp(`/admin/${path}$`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBe(0);
  }
});

test("the owner's notice shows on the site at once, and a new photo is stored", async ({ page }) => {
  await signedIn(page, "owner");
  await page.goto("/admin/settings");
  await page.locator('[id="notice.mr"]').fill("चाचणी सूचना");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto("/hi");
  await expect(page.getByText("चाचणी सूचना").first()).toBeVisible();

  await page.goto("/admin/doctor");
  await page.locator("input[type=file]").setInputFiles({ name: "bad.jpg", mimeType: "image/jpeg", buffer: Buffer.from("<script>") });
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(page.getByText("Use a JPG, PNG or WebP photo")).toBeVisible();
  await page.locator("input[type=file]").setInputFiles("public/images/dr-onkar-kondolikar.jpg");
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto("/mr");
  const image = page.locator('main img[src*="media"]').first();
  await expect(image).toBeVisible();
  expect(await image.evaluate((e: HTMLImageElement) => e.decode().then(() => e.naturalWidth))).toBeGreaterThan(100);
});

test("a new user has to choose a password first", async ({ page }) => {
  await signIn(page, "newcomer");
  await expect(page).toHaveURL(/\/admin\/password$/);
  await page.goto("/admin/bookings");
  await expect(page).toHaveURL(/\/admin\/password$/);
  await page.locator("#current").fill(DEMO_PASSWORD);
  await page.locator("#password").fill("a-new-demo-password");
  await page.locator("#repeat").fill("a-new-demo-password");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.locator("#login").fill("newcomer");
  await page.locator("#password").fill("a-new-demo-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin/bookings");
  await expect(page).toHaveURL(/\/admin\/login$/);
});
