import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { DEMO_PASSWORD } from "../scripts/demo-users";

const PAGES = ["", "/treatments", "/concerns", "/concerns/skin", "/doctors/dr-onkar-kondolikar", "/packages", "/prakriti", "/clinic", "/contact", "/blog", "/privacy", "/terms", "/book", "/booking/wrong", "/no-such-page"];

/** Every automatic WCAG 2.2 A and AA rule. */
async function accessible(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  expect.soft(violations.map((v) => `${where}: ${v.id} ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
}
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const watch = (page: Page) => {
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) problems.push(m.text()); });
  page.on("pageerror", (e) => problems.push(e.message));
  return problems;
};

const half = Math.ceil(PAGES.length / 2);
for (const [locale, paths] of ["mr", "hi", "en"].flatMap((l) => [[l, PAGES.slice(0, half)], [l, PAGES.slice(half)]] as const)) {
  test(`public pages in ${locale} from "${paths[0]}": accessible, no overflow, no policy errors`, async ({ page }) => {
    const problems = watch(page);
    for (const path of paths) {
      const response = await page.goto(`/${locale}${path}`);
      expect(response?.headers()["content-security-policy"], path).toContain("frame-ancestors 'none'");
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.locator("html").getAttribute("lang")).toBe(`${locale}-IN`);
      await accessible(page, path);
      // 320 px is what a 1280 px screen leaves at 400% zoom, which covers 200% as well.
      await page.setViewportSize({ width: 320, height: 640 });
      expect(await overflow(page), `${path} at 320 px`).toBe(0);
      await page.setViewportSize({ width: 360, height: 760 });
    }
    expect(problems).toEqual([]);
  });
}

test("desktop pages are accessible, and the map opens inside the policy", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const problems = watch(page);
  for (const path of ["", "/concerns/skin", "/book"]) {
    await page.goto(`/mr${path}`);
    await accessible(page, `desktop ${path}`);
  }
  await page.route("https://www.google.com/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>Map</title>" }));
  await page.goto("/en/contact");
  await page.getByRole("button", { name: "Show map" }).click();
  await expect(page.frameLocator("iframe").locator("html")).toBeAttached();
  expect(problems).toEqual([]);
});

test("the keyboard reaches the content, the menu and the quiz", async ({ page }) => {
  await page.goto("/en");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await page.getByRole("button", { name: "Open menu" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await accessible(page, "menu");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("booking and admin pages run only their own scripts", async ({ page, request }) => {
  const nonce = async () => /'nonce-([^']+)'/.exec((await request.get("/en/book")).headers()["content-security-policy"] ?? "")?.[1];
  const [one, two] = [await nonce(), await nonce()];
  expect(one).toBeTruthy();
  expect(one).not.toBe(two);
  await page.goto("/en/book");
  await page.evaluate(() => {
    const script = document.createElement("div");
    script.innerHTML = "<img src=x onerror='window.injected = true'>";
    document.body.append(script);
  });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => "injected" in window)).toBe(false);
});

const ADMIN = ["", "/menu", "/bookings", "/bookings?view=week", "/bookings/new", "/enquiries", "/leave", "/content/concerns", "/content/concerns/skin", "/content/concerns/diabetes", "/doctor", "/reviews", "/settings", "/users", "/log", "/password"];
for (const lang of ["mr", "en"]) {
  for (const [part, paths] of [ADMIN.slice(0, 5), ADMIN.slice(5, 10), ADMIN.slice(10)].entries()) {
    test(`admin pages are accessible in ${lang}, part ${part + 1}`, async ({ page }) => {
      const problems = watch(page);
      await page.context().addCookies([{ name: "admin_lang", value: lang, domain: "localhost", path: "/admin" }]);
      await page.goto("/admin/login");
      await accessible(page, "login");
      // Each login is blocked after ten tries, so the tests share them out. Only an owner sees the last part.
      await page.locator("#login").fill(part === 2 ? "owner" : "reception");
      await page.locator("#password").fill(DEMO_PASSWORD);
      await page.locator("main button[type=submit]").click();
      await page.waitForURL(/\/admin$/);
      for (const path of paths) {
        await page.goto(`/admin${path}`);
        // The free times load after the page.
        if (path === "/bookings/new") await expect(page.locator("main h3").first()).toBeVisible();
        await accessible(page, `admin${path}`);
      }
      expect(problems).toEqual([]);
    });
  }
}
