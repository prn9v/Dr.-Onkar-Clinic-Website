import type { BookingRules, OpeningHours } from "@/lib/types";
import { addDays, DAY, fromIndia, HOUR, indiaDate, indiaTime, MINUTE, weekday } from "@/lib/time";

export interface Interval { startAt: Date; endAt: Date }
export interface SlotView { startAt: string; time: string }
export interface DayView {
  date: string;
  /** over: open today, but no time is left. noVideo: the clinic is open, but not for video. */
  state: "open" | "closed" | "full" | "over" | "noVideo";
  slots: SlotView[];
}

const overlaps = (a: Interval, b: Interval) => a.startAt < b.endAt && b.startAt < a.endAt;

export const slotMinutesOn = (rules: BookingRules, date: string) =>
  rules.nextSlotLength && date >= rules.nextSlotLength.from ? rules.nextSlotLength.minutes : rules.slotMinutes;

/** Every slot of a day before leave and bookings are taken away. */
export function dayGrid(date: string, hours: OpeningHours[], rules: BookingRules): Interval[] {
  const length = slotMinutesOn(rules, date) * MINUTE;
  const day = weekday(date);
  const breaks = rules.breaks.filter((b) => b.day === day).map((b) => ({ startAt: fromIndia(date, b.open), endAt: fromIndia(date, b.close) }));
  return hours.filter((h) => h.day === day).flatMap((h) => {
    const close = fromIndia(date, h.close).getTime();
    const slots: Interval[] = [];
    for (let start = fromIndia(date, h.open).getTime(); start + length <= close; start += length) {
      slots.push({ startAt: new Date(start), endAt: new Date(start + length) });
    }
    return slots.filter((slot) => !breaks.some((b) => overlaps(slot, b)));
  });
}

interface Input { now: Date; hours: OpeningHours[]; rules: BookingRules; closures: Interval[]; booked: Interval[] }

export const bookingRange = (now: Date, rules: BookingRules): Interval => {
  const startAt = fromIndia(indiaDate(now));
  return { startAt, endAt: new Date(startAt.getTime() + rules.daysAhead * DAY) };
};

export function buildAvailability({ now, hours, rules, closures, booked }: Input): DayView[] {
  const earliest = now.getTime() + rules.minNoticeHours * HOUR;
  return Array.from({ length: rules.daysAhead }, (_, i) => {
    const date = addDays(indiaDate(now), i);
    const working = dayGrid(date, hours, rules).filter((slot) => !closures.some((c) => overlaps(slot, c)));
    const inTime = working.filter((slot) => slot.startAt.getTime() >= earliest);
    const free = inTime.filter((slot) => !booked.some((b) => overlaps(slot, b)));
    const state = !working.length ? "closed" : !inTime.length ? "over" : !free.length ? "full" : "open";
    return { date, state, slots: free.map(({ startAt }) => ({ startAt: startAt.toISOString(), time: indiaTime(startAt) })) };
  });
}

export function nearestSlots(days: DayView[], startAt: string, count = 3): SlotView[] {
  const wanted = Date.parse(startAt);
  return days
    .flatMap((day) => day.slots)
    .sort((a, b) => Math.abs(Date.parse(a.startAt) - wanted) - Math.abs(Date.parse(b.startAt) - wanted))
    .slice(0, count)
    .sort((a, b) => a.startAt.localeCompare(b.startAt));
}
