"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelAppointment, moveAppointment } from "@/app/actions";
import type { Locale } from "@/i18n/routing";
import { slotLabel } from "@/lib/booking/label";
import type { SlotView } from "@/lib/booking/slots";
import type messages from "@/messages/mr.json";
import { Button } from "../ui/button";
import { SlotPicker, type PickerLabels } from "./slot-picker";

interface Props {
  token: string;
  mode: "clinic" | "video";
  locale: Locale;
  labels: (typeof messages)["manage"];
  picker: PickerLabels;
  unavailable: string;
}

export function ManageActions({ token, mode: visit, locale, labels, picker, unavailable }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "move" | "cancel">("idle");
  const [slot, setSlot] = useState<string>();
  const [alternatives, setAlternatives] = useState<SlotView[]>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; good?: boolean }>();

  async function run(action: () => ReturnType<typeof cancelAppointment>, success?: string) {
    setBusy(true);
    setMessage(undefined);
    const result = await action().catch(() => ({ ok: false, error: "unavailable" }) as const);
    setBusy(false);
    if (!result.ok && result.error === "taken") {
      setSlot(undefined);
      setAlternatives(result.alternatives);
      return;
    }
    setMode("idle");
    setSlot(undefined);
    if (result.ok) setMessage(success ? { text: success, good: true } : undefined);
    else setMessage({ text: result.error === "unavailable" ? unavailable : labels[result.error] });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div role="status">{message && <p className={`border-l-4 bg-sage px-5 py-4 ${message.good ? "border-tulsi" : "border-brick"}`}>{message.text}</p>}</div>
      {mode === "idle" && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" onClick={() => { setMessage(undefined); setAlternatives(undefined); setMode("move"); }}>{labels.reschedule}</Button>
          <Button variant="outline" className="border-brick text-brick" onClick={() => { setMessage(undefined); setMode("cancel"); }}>{labels.cancel}</Button>
        </div>
      )}
      {mode === "cancel" && (
        <div className="rounded-card border-2 border-brick p-5">
          <p className="font-medium">{labels.cancelAsk}</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button disabled={busy} className="bg-brick hover:bg-brick" onClick={() => run(() => cancelAppointment(token))}>{busy ? labels.working : labels.cancelYes}</Button>
            <Button disabled={busy} variant="outline" onClick={() => setMode("idle")}>{labels.keep}</Button>
          </div>
        </div>
      )}
      {mode === "move" && (
        <section aria-label={labels.reschedule}>
          <SlotPicker endpoint={`/api/availability?mode=${visit}`} locale={locale} labels={picker} selected={slot} alternatives={alternatives} onSelect={(next) => { setSlot(next); }} />
          <p className="mt-6">{labels.moveNote}</p>
          <div className="mt-4 flex flex-col gap-3">
            {slot && <Button disabled={busy} onClick={() => run(() => moveAppointment(token, slot), labels.moved)}>{busy ? labels.working : labels.moveTo.replace("{slot}", slotLabel(slot, locale))}</Button>}
            <Button disabled={busy} variant="outline" onClick={() => setMode("idle")}>{labels.keep}</Button>
          </div>
        </section>
      )}
    </div>
  );
}
