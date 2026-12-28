"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { AdminResult } from "@/app/admin/actions";
import type { AdminErrorCode } from "@/messages/admin";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { controlStyle, Field } from "../ui/field";

export type FormLabels = { save: string; saved: string; saveAnyway: string; working: string; reason: string; errors: Record<AdminErrorCode, string> };

interface Props {
  action: (data: FormData) => Promise<AdminResult>;
  labels: FormLabels;
  submit?: string;
  /** Shown names for the field keys that an "incomplete" answer lists. */
  names?: Record<string, string>;
  /** Address to open afterwards. "{value}" is replaced by the answer. */
  next?: string;
  /** Empty the form after saving, for "add" forms. */
  clear?: boolean;
  variant?: "primary" | "outline";
  className?: string;
  children?: React.ReactNode;
}

/** Sends a form to a server action, keeps what was typed when it fails, and asks again when the server wants a confirmation or a reason. */
export function ActionForm({ action, labels, submit = labels.save, names, next, clear, variant, className, children }: Props) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<AdminResult>();
  const problem = answer && !answer.ok ? answer : undefined;

  async function send(confirmed = false) {
    if (!form.current?.reportValidity()) return;
    const data = new FormData(form.current);
    if (confirmed) data.set("confirmed", "yes");
    setBusy(true);
    const result = await action(data).catch((): AdminResult => ({ ok: false, error: "unavailable" }));
    if (result.ok && next) return window.location.assign(next.replace("{value}", result.value ?? ""));
    setBusy(false);
    setAnswer(result);
    if (!result.ok) return;
    if (clear) form.current?.reset();
    router.refresh();
  }

  return (
    <form ref={form} onSubmit={(event) => { event.preventDefault(); void send(); }} className={cn("space-y-5", className)}>
      {children}
      <div role="alert" className="empty:hidden">
        {problem && (
          <div className="border-l-4 border-brick bg-sage px-4 py-3">
            <p>{labels.errors[problem.error]}</p>
            {!!problem.items?.length && <ul className="mt-2 list-disc pl-6 font-medium">{problem.items.map((item) => <li key={item}>{names?.[item] ?? item}</li>)}</ul>}
            {problem.error === "flagged" && <div className="mt-3"><Field id="reason" label={labels.reason}><textarea id="reason" name="reason" minLength={10} maxLength={500} required className={cn(controlStyle, "min-h-24 py-2")} /></Field></div>}
            {problem.error === "affected" && <Button type="button" variant="outline" className="mt-3 bg-rice" disabled={busy} onClick={() => void send(true)}>{labels.saveAnyway}</Button>}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant={variant} disabled={busy} className={cn(busy && "opacity-70")}>{busy ? labels.working : submit}</Button>
        <p role="status">{answer?.ok && !busy && labels.saved}</p>
      </div>
    </form>
  );
}
