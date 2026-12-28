import type { Locale } from "@/i18n/routing";
import type { OpeningHours } from "./types";

const PERIODS: Record<"mr" | "hi", [until: number, word: string][]> = {
  mr: [[12, "सकाळी"], [16, "दुपारी"], [19, "संध्याकाळी"], [24, "रात्री"]],
  hi: [[12, "सुबह"], [16, "दोपहर"], [19, "शाम"], [24, "रात"]],
};

export function formatTime(time: string, locale: Locale) {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const clock = `${hour % 12 || 12}${minute || locale === "en" ? `:${String(minute).padStart(2, "0")}` : ""}`;
  if (locale === "en") return `${clock} ${hour < 12 ? "am" : "pm"}`;
  return `${PERIODS[locale].find(([until]) => hour < until)?.[1]} ${clock}`;
}

export function formatHours({ open, close }: Pick<OpeningHours, "open" | "close">, locale: Locale) {
  const from = formatTime(open, locale);
  const to = formatTime(close, locale);
  return { mr: `${from} ते ${to}`, hi: `${from} से ${to} बजे तक`, en: `${from} to ${to}` }[locale];
}

/** Day of the week at the clinic, whatever the visitor's own time zone is. */
export function clinicWeekday(now = new Date()) {
  const name = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Kolkata" }).format(now);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name);
}
