"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** All three languages stay in the form; only one is visible. */
export function LangTabs({ label, tabs }: { label: string; tabs: { lang: string; label: string; content: React.ReactNode }[] }) {
  const [open, setOpen] = useState(tabs[0]?.lang);
  return (
    <div>
      <div role="group" aria-label={label} className="flex gap-2">
        {tabs.map((tab) => <button key={tab.lang} type="button" aria-pressed={tab.lang === open} onClick={() => setOpen(tab.lang)} className={cn("min-h-12 flex-1 rounded-control border px-3", tab.lang === open ? "border-tulsi bg-tulsi text-white" : "border-muted bg-white hover:bg-sage")}>{tab.label}</button>)}
      </div>
      {tabs.map((tab) => <div key={tab.lang} hidden={tab.lang !== open} className="mt-5 space-y-5">{tab.content}</div>)}
    </div>
  );
}
