import { afterEach, describe, expect, it, vi } from "vitest";
import * as clinic from "@/data/clinic";
import { concernDetails } from "@/data/concern-details";
import { concerns } from "@/data/concerns";
import { policies } from "@/data/policies";
import { doshaInfo, quizQuestions } from "@/data/quiz";
import { getConcerns, getPatientVideos, getTreatments } from "@/lib/content";
import { clinicWeekday, formatHours } from "@/lib/hours";
import { isOfferActive, isPreviewable, isTreatmentPublic } from "@/lib/publishing";
import en from "@/messages/en.json";
import hi from "@/messages/hi.json";
import mr from "@/messages/mr.json";

const messages = { mr, hi, en };
/** Everything written for the site outside the messages files. */
const content = [concernDetails, policies, quizQuestions, doshaInfo];

function flatten(value: object, prefix = ""): [string, string][] {
  return Object.entries(value).flatMap(([key, v]) => (typeof v === "string" ? [[prefix + key, v] as [string, string]] : flatten(v, `${prefix}${key}.`)));
}

afterEach(() => vi.unstubAllEnvs());

describe("publishing rules", () => {
  it("shows exactly the four launch concerns", async () => {
    expect((await getConcerns()).map((c) => c.slug)).toEqual(["joint-back-neck-pain", "digestion-acidity", "skin", "hair-scalp"]);
  });

  it("keeps every held or unconfirmed item as a draft", () => {
    const uncleared = [...concerns, ...clinic.treatments, ...clinic.packages].filter((i) => i.legalStatus !== "publish");
    expect(uncleared.length).toBeGreaterThan(25);
    expect(uncleared.every((i) => i.status === "draft")).toBe(true);
  });

  it("gives every public concern the same complete sections in all three languages", () => {
    for (const concern of concerns.filter((c) => c.status === "published")) {
      for (const locale of ["mr", "hi", "en"] as const) {
        const detail = concern.detail?.[locale];
        expect(detail?.urgent.length, concern.slug + locale).toBeGreaterThanOrEqual(3);
        expect(flatten(detail ?? {}).map(([key]) => key)).toEqual(flatten(concern.detail?.mr ?? {}).map(([key]) => key));
      }
    }
  });

  it("needs a warning and the doctor's approval before a treatment is public", () => {
    const base = { ...clinic.treatments[0]!, status: "published" as const, legalStatus: "publish" as const };
    const approved = { reviewedBy: "Doctor", reviewedAt: new Date() };
    const whoShouldAvoid = { mr: "x", hi: "", en: "" };
    expect(isTreatmentPublic({ ...base, ...approved })).toBe(false);
    expect(isTreatmentPublic({ ...base, whoShouldAvoid })).toBe(false);
    expect(isTreatmentPublic({ ...base, ...approved, whoShouldAvoid, legalStatus: "hold" })).toBe(false);
    expect(isTreatmentPublic({ ...base, ...approved, whoShouldAvoid })).toBe(true);
  });

  it("previews unconfirmed drafts in development only", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(concerns.filter(isPreviewable)).toEqual([]);
    vi.stubEnv("NODE_ENV", "development");
    expect(concerns.filter(isPreviewable).map((c) => c.slug)).toEqual(["stress-sleep"]);
  });

  it("shows no treatment before the doctor confirms it", async () => {
    expect(await getTreatments()).toEqual([]);
  });

  it("hides patient videos in production until consent and review are recorded", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(await getPatientVideos()).toEqual([]);
  });

  it("keeps the opening offer off by default and inside its dates", () => {
    expect(isOfferActive(clinic.settings.openingOffer)).toBe(false);
    const offer = { ...clinic.settings.openingOffer, enabled: true, startsAt: new Date("2027-01-01"), endsAt: new Date("2027-02-01") };
    expect(isOfferActive(offer, new Date("2027-01-15"))).toBe(true);
    expect(isOfferActive(offer, new Date("2027-02-01"))).toBe(false);
    expect(isOfferActive({ ...offer, endsAt: undefined }, new Date("2027-01-15"))).toBe(false);
  });
});

describe("translations", () => {
  it.each(["hi", "en"] as const)("%s has the same keys as Marathi, all filled", (locale) => {
    const other = flatten(messages[locale]);
    expect(other.map(([key]) => key).sort()).toEqual(flatten(mr).map(([key]) => key).sort());
    expect(other.filter(([, text]) => !text.trim())).toEqual([]);
  });

  it("contain no medical promises or years of experience", () => {
    const banned = /\bcures?\b|\bcured\b|guarante|100 ?%|permanent|side.effects|without surgery|40 (years|वर्ष)|कायमचा|कायमस्वरूपी|हमखास|खात्रीशीर|दुष्परिणाम|शस्त्रक्रियेशिवाय|गारंटी|हमेशा के लिए|साइड इफ़?ेक्ट|बिना ऑपरेशन/i;
    const texts = [...Object.values(messages).flatMap((m) => flatten(m)), ...flatten(clinic), ...content.flatMap((c) => flatten(c))];
    expect(texts.filter(([, text]) => banned.test(text))).toEqual([]);
  });

  it("do not name a held condition", () => {
    const names = concerns.filter((c) => c.legalStatus === "hold").flatMap((c) => Object.values(c.name).flatMap((n) => n.split(/, | \/ /)));
    const publicText = [
      ...Object.values(messages).flatMap((m) => flatten(m)),
      ...concerns.filter((c) => c.status === "published").flatMap((c) => flatten({ name: c.name, covers: c.covers ?? {} })),
      ...content.flatMap((c) => flatten(c)),
    ].map(([, text]) => text.toLowerCase()).join("\n");
    expect(names.filter((name) => publicText.includes(name.toLowerCase()))).toEqual([]);
  });
});

describe("hours", () => {
  it("formats the time in each language", () => {
    const hours = { open: "11:00", close: "20:00" };
    expect(formatHours(hours, "mr")).toBe("सकाळी 11 ते रात्री 8");
    expect(formatHours(hours, "hi")).toBe("सुबह 11 से रात 8 बजे तक");
    expect(formatHours(hours, "en")).toBe("11:00 am to 8:00 pm");
    expect(formatHours({ open: "12:30", close: "16:00" }, "mr")).toBe("दुपारी 12:30 ते संध्याकाळी 4");
  });

  it("uses the day in Yavatmal, not in UTC", () => {
    expect(clinicWeekday(new Date("2027-01-02T20:00:00Z"))).toBe(0); // Sunday 01:30 in India
  });
});
