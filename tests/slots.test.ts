import { describe, expect, it } from "vitest";
import { settings } from "@/data/clinic";
import { buildAvailability, dayGrid, nearestSlots } from "@/lib/booking/slots";
import { formatDate, fromIndia, indiaDate, indiaTime } from "@/lib/time";

const { weeklyHours: hours, booking: rules } = settings;
// Friday 15 January 2027, 9:00 in India.
const now = fromIndia("2027-01-15", "09:00");
const view = (over: Partial<Parameters<typeof buildAvailability>[0]> = {}) =>
  buildAvailability({ now, hours, rules, closures: [], booked: [], ...over });

describe("time in India", () => {
  it("stores UTC and shows India time, also across midnight", () => {
    expect(fromIndia("2027-01-15", "11:00").toISOString()).toBe("2027-01-15T05:30:00.000Z");
    const late = new Date("2027-01-15T19:00:00Z");
    expect([indiaDate(late), indiaTime(late)]).toEqual(["2027-01-16", "00:30"]);
  });

  it("writes dates with ordinary digits in every language", () => {
    for (const locale of ["mr", "hi", "en"] as const) expect(formatDate("2027-01-15", locale)).toMatch(/15.*2027/);
  });
});

describe("slots", () => {
  it("offers 18 half-hour slots from 11:00 to 19:30", () => {
    const slots = view()[1]!.slots;
    expect([slots.length, slots[0]!.time, slots.at(-1)!.time]).toEqual([18, "11:00", "19:30"]);
  });

  it("covers 14 days and closes on Sunday", () => {
    const days = view();
    expect(days).toHaveLength(14);
    expect(days.filter((d) => d.state === "closed").map((d) => d.date)).toEqual(["2027-01-17", "2027-01-24"]);
  });

  it("needs two hours of notice", () => {
    expect(view({ now: fromIndia("2027-01-15", "13:10") })[0]!.slots[0]!.time).toBe("15:30");
    expect(view({ now: fromIndia("2027-01-15", "18:00") })[0]).toMatchObject({ state: "over", slots: [] });
  });

  it("takes away breaks, leave and booked times", () => {
    const breaks = [{ day: 5, open: "14:00", close: "15:00" }];
    expect(dayGrid("2027-01-15", hours, { ...rules, breaks }).map((s) => indiaTime(s.startAt))).not.toContain("14:30");
    const partOfDay = { startAt: fromIndia("2027-01-16", "11:15"), endAt: fromIndia("2027-01-16", "12:00") };
    expect(view({ closures: [partOfDay] })[1]!.slots[0]!.time).toBe("12:00");
    const day = { startAt: fromIndia("2027-01-16"), endAt: fromIndia("2027-01-17") };
    expect(view({ closures: [day] })[1]).toMatchObject({ state: "closed", slots: [] });
    expect(view({ booked: [day] })[1]!.state).toBe("full");
  });

  it("changes the slot length only from its start date", () => {
    const next = { ...rules, nextSlotLength: { minutes: 60, from: "2027-01-18" } };
    expect([dayGrid("2027-01-16", hours, next).length, dayGrid("2027-01-18", hours, next).length]).toEqual([18, 9]);
  });

  it("suggests the nearest free times", () => {
    const taken = fromIndia("2027-01-16", "15:00");
    const days = view({ booked: [{ startAt: taken, endAt: fromIndia("2027-01-16", "15:30") }] });
    expect(nearestSlots(days, taken.toISOString()).map((s) => s.time)).toEqual(["14:00", "14:30", "15:30"]);
  });
});
