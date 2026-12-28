"use client";

import { useState } from "react";
import { slotLabel } from "@/lib/booking/label";
import type { AdminLang } from "@/messages/admin";
import { SlotPicker, type PickerLabels } from "../booking/slot-picker";

/** Chooses a free time inside a form. The value travels in a hidden field. */
export function TimeField({ lang, chosen, picker }: { lang: AdminLang; chosen: string; picker: PickerLabels }) {
  const [startAt, setStartAt] = useState<string>();
  return (
    <div>
      <SlotPicker locale={lang} labels={picker} endpoint="/api/admin/availability" selected={startAt} onSelect={setStartAt} />
      <input type="hidden" name="startAt" value={startAt ?? ""} />
      {startAt && <p className="mt-5 border-l-4 border-haldi bg-sage px-4 py-3" role="status">{chosen}: <strong>{slotLabel(startAt, lang)}</strong></p>}
    </div>
  );
}
