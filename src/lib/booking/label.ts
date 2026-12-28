import type { Locale } from "@/i18n/routing";
import { formatTime } from "@/lib/hours";
import { formatDate, indiaDate, indiaTime } from "@/lib/time";

/** For example "Friday, 15 January 2027, 11:30 am". */
export function slotLabel(startAt: string, locale: Locale) {
  const at = new Date(startAt);
  return `${formatDate(indiaDate(at), locale)}, ${formatTime(indiaTime(at), locale)}`;
}
