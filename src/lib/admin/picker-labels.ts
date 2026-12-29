import en from "@/messages/en.json";
import mr from "@/messages/mr.json";
import type { AdminLang } from "@/messages/admin";
import type { PickerLabels } from "@/components/booking/slot-picker";

const KEYS = ["loading", "loadError", "retry", "closed", "full", "over", "noVideo", "noSlots", "morning", "afternoon", "evening", "taken", "nearest"] as const;

export function pickerLabels(lang: AdminLang) {
  const source = lang === "en" ? en.booking : mr.booking;
  return Object.fromEntries(KEYS.map((key) => [key, source[key]])) as PickerLabels;
}
