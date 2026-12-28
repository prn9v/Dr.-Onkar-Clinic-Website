import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { doctor, settings, treatments } from "@/data/clinic";
import { concerns } from "@/data/concerns";
import { clinicJsonLd, pageMetadata, physicianJsonLd } from "@/lib/seo";

// next-intl's navigation needs the Next.js runtime. Only the address format matters here.
vi.mock("@/i18n/navigation", () => ({ getPathname: ({ locale, href }: { locale: string; href: string }) => `/${locale}${href === "/" ? "" : href}` }));

describe("search engines", () => {
  it("get every public page in three languages and nothing uncleared", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toHaveLength((7 + 1 + 4) * 3);
    const hidden = [...concerns.filter((c) => c.status === "draft"), ...treatments].map((item) => `/${item.slug}`);
    expect(urls.filter((url) => hidden.some((slug) => url.endsWith(slug)))).toEqual([]);
    expect(urls.filter((url) => /admin|book|privacy|terms/.test(url))).toEqual([]);
  });

  it("get structured data with confirmed facts only", () => {
    const data = JSON.stringify([clinicJsonLd(settings, "en", "Clinic"), physicianJsonLd(doctor, settings, "en")]);
    expect(data).not.toMatch(/rating|review|experience|BAMS|"MD"|undefined/i);
    const held = concerns.filter((c) => c.legalStatus === "hold").map((c) => c.name.en.toLowerCase());
    expect(held.filter((name) => data.toLowerCase().includes(name))).toEqual([]);
  });

  it("are sent to the Marathi page when a translation is missing", () => {
    const meta = pageMetadata({ locale: "en", href: "/concerns/skin", title: "", description: "", locales: ["mr"] });
    expect(meta.alternates?.canonical).toMatch(/\/mr\/concerns\/skin$/);
    expect(Object.keys(meta.alternates?.languages ?? {})).toEqual(["mr-IN", "x-default"]);
  });
});
