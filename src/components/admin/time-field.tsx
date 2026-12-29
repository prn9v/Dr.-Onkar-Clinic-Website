"use client";

import { useState } from "react";
import { slotLabel } from "@/lib/booking/label";
import type { AdminLang } from "@/messages/admin";
import { controlStyle } from "../ui/field";
import { SlotPicker, type PickerLabels } from "../booking/slot-picker";

/** Chooses a free time inside a form. The value travels in a hidden field. */
interface Props {
  lang: AdminLang;
  chosen: string;
  picker: PickerLabels;
  mode?: "clinic" | "video";
  /** Given when the form may choose between the clinic and video. */
  choice?: { label: string; clinic: string; video: string; extra: React.ReactNode };
}

export function TimeField({ lang, chosen, picker, mode: fixed = "clinic", choice }: Props) {
  const [mode, setMode] = useState(fixed);
  const [startAt, setStartAt] = useState<string>();
  return (
    <div>
      {choice && (
        <div className="mb-6 space-y-3">
          <label htmlFor="mode" className="font-medium">{choice.label}</label>
          <select id="mode" name="mode" value={mode} onChange={(event) => { setMode(event.target.value as typeof mode); setStartAt(undefined); }} className={controlStyle}>
            <option value="clinic">{choice.clinic}</option><option value="video">{choice.video}</option>
          </select>
          {mode === "video" && choice.extra}
        </div>
      )}
      <SlotPicker key={mode} locale={lang} labels={picker} endpoint={`/api/admin/availability?mode=${mode}`} selected={startAt} onSelect={setStartAt} />
      <input type="hidden" name="startAt" value={startAt ?? ""} />
      {startAt && <p className="mt-5 border-l-4 border-haldi bg-sage px-4 py-3" role="status">{chosen}: <strong>{slotLabel(startAt, lang)}</strong></p>}
    </div>
  );
}
