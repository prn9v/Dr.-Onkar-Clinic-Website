import type { Locale } from "@/i18n/routing";

/** Times are stored in UTC and shown in India. India has one fixed offset and no daylight saving. */
const OFFSET = "+05:30";
const OFFSET_MS = 5.5 * 60 * 60 * 1000;
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** "2027-01-15" and "14:30" in India for a moment in time. */
export const indiaDate = (at: Date) => new Date(at.getTime() + OFFSET_MS).toISOString().slice(0, 10);
export const indiaTime = (at: Date) => new Date(at.getTime() + OFFSET_MS).toISOString().slice(11, 16);
export const fromIndia = (date: string, time = "00:00") => new Date(`${date}T${time}:00${OFFSET}`);
export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
/** 0 is Sunday. */
export const weekday = (date: string) => new Date(date).getUTCDay();

export function formatDate(date: string, locale: Locale, style: "long" | "short" = "long") {
  // The clinic writes ordinary digits in Marathi and Hindi too.
  return new Intl.DateTimeFormat(`${locale}-IN-u-nu-latn`, {
    timeZone: "UTC", day: "numeric", month: style, weekday: style, ...(style === "long" && { year: "numeric" }),
  }).format(new Date(date));
}
