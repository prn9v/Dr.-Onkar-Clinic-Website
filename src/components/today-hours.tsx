"use client";

import { useSyncExternalStore } from "react";
import { clinicWeekday } from "@/lib/hours";

const subscribe = () => () => {};

/**
 * Pages are cached, so the server cannot know which day a visitor sees them.
 * It renders the weekly hours, and the browser replaces them with today's.
 */
export function TodayHours({ weekly, byDay }: { weekly: string; byDay: string[] }) {
  const day = useSyncExternalStore(subscribe, () => clinicWeekday(), () => null);
  return <span>{day === null ? weekly : byDay[day]}</span>;
}
