"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { slotLabel } from "@/lib/booking/label";
import type { DayView, SlotView } from "@/lib/booking/slots";
import { formatTime } from "@/lib/hours";
import { formatDate, indiaDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

export type PickerLabels = Record<
  "loading" | "loadError" | "retry" | "closed" | "full" | "over" | "noVideo" | "noSlots" | "morning" | "afternoon" | "evening" | "taken" | "nearest", string
>;

const PARTS = [["morning", 0, 12], ["afternoon", 12, 16], ["evening", 16, 24]] as const;

interface Props {
  locale: Locale;
  labels: PickerLabels;
  selected?: string;
  onSelect: (startAt: string) => void;
  /** Set when the chosen slot was just taken by someone else. */
  alternatives?: SlotView[];
  endpoint?: string;
}

export function SlotPicker({ locale, labels, selected, onSelect, alternatives, endpoint = "/api/availability" }: Props) {
  const [days, setDays] = useState<DayView[] | "loading" | "error">("loading");
  const [picked, setPicked] = useState<string | undefined>(selected && indiaDate(new Date(selected)));

  const load = useCallback(async () => {
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) throw new Error();
      setDays(((await response.json()) as { days: DayView[] }).days);
    } catch {
      setDays("error");
    }
  }, [endpoint]);
  // Always asks again, so leave added by the clinic and new bookings show at once.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request
  useEffect(() => { void load(); }, [load, alternatives]);

  const slotButton = (slot: SlotView, text: string) => (
    <button
      key={slot.startAt} type="button" aria-pressed={selected === slot.startAt} onClick={() => onSelect(slot.startAt)}
      className={cn("min-h-[52px] rounded-control border px-2 leading-snug hover:border-tulsi hover:bg-sage", selected === slot.startAt ? "border-tulsi bg-tulsi text-white hover:bg-tulsi-dark" : "border-muted bg-white")}
    >
      {text}
    </button>
  );

  const warning = alternatives && (
    <div role="alert" className="mb-6 border-l-4 border-brick bg-sage px-5 py-4">
      <p className="font-medium">{labels.taken}</p>
      {alternatives.length > 0 && (
        <>
          <p className="mt-3 text-base">{labels.nearest}</p>
          <div className="mt-2 grid gap-2">{alternatives.map((slot) => slotButton(slot, slotLabel(slot.startAt, locale)))}</div>
        </>
      )}
    </div>
  );

  if (days === "loading") return <>{warning}<p role="status" className="min-h-80 text-muted">{labels.loading}</p></>;
  if (days === "error") {
    return (
      <div role="alert" className="border-l-4 border-brick bg-sage px-5 py-4">
        <p>{labels.loadError}</p>
        <Button variant="outline" className="mt-3 bg-rice" onClick={() => { setDays("loading"); void load(); }}>{labels.retry}</Button>
      </div>
    );
  }
  const open = days.find((d) => d.date === picked && d.state === "open") ?? days.find((d) => d.state === "open");
  if (!open) return <p role="status" className="border-l-4 border-haldi bg-sage px-5 py-4">{labels.noSlots}</p>;

  return (
    <>
      {warning}
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
        {days.map((day) => (
          <li key={day.date}>
            <button
              type="button" disabled={day.state !== "open"} aria-pressed={day === open} onClick={() => setPicked(day.date)}
              className={cn(
                "flex min-h-16 w-full flex-col items-center justify-center rounded-control border px-1 py-2 text-base leading-snug",
                day === open ? "border-2 border-tulsi bg-sage font-bold" : day.state === "open" ? "border-muted bg-white hover:border-tulsi hover:bg-sage" : "border-line text-muted",
              )}
            >
              <span>{formatDate(day.date, locale, "short")}</span>
              {day.state !== "open" && <span className="text-small">{labels[day.state]}</span>}
            </button>
          </li>
        ))}
      </ul>
      <h3 className="mt-8" aria-live="polite">{formatDate(open.date, locale)}</h3>
      {PARTS.map(([part, from, to]) => {
        const slots = open.slots.filter((slot) => { const hour = Number(slot.time.slice(0, 2)); return hour >= from && hour < to; });
        return slots.length > 0 && (
          <div key={part} role="group" aria-labelledby={`slots-${part}`} className="mt-5">
            <p id={`slots-${part}`} className="font-medium">{labels[part]}</p>
            <div className="mt-2 grid grid-cols-2 gap-2 min-[400px]:grid-cols-3 sm:grid-cols-4">
              {slots.map((slot) => slotButton(slot, formatTime(slot.time, locale)))}
            </div>
          </div>
        );
      })}
    </>
  );
}
