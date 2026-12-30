"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminResult } from "@/app/admin/actions";
import type { AdminErrorCode } from "@/messages/admin";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

interface Props {
  action: () => Promise<AdminResult>;
  label: string;
  labels: { working: string; yes: string; no: string; errors: Record<AdminErrorCode, string> };
  /** Asks this question before doing it. */
  ask?: string;
  danger?: boolean;
  variant?: "primary" | "outline";
}

export function ActionButton({ action, label, labels, ask, danger, variant = "outline" }: Props) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "asking" | "busy">("idle");
  const [error, setError] = useState<AdminErrorCode>();

  async function go() {
    setState("busy");
    setError(undefined);
    const result = await action().catch((): AdminResult => ({ ok: false, error: "unavailable" }));
    setState("idle");
    if (!result.ok) setError(result.error);
    // Some browsers block this. The message then waits in the list of messages to send.
    else if (result.value?.startsWith("https://wa.me/")) window.open(result.value, "_blank", "noopener");
    router.refresh();
  }

  return (
    <div>
      {state === "asking" ? (
        <div className="rounded-card border-2 border-brick p-4">
          <p className="font-medium">{ask}</p>
          <div className="mt-3 flex gap-3"><Button className="bg-brick hover:bg-brick" onClick={go}>{labels.yes}</Button><Button variant="outline" onClick={() => setState("idle")}>{labels.no}</Button></div>
        </div>
      ) : (
        <Button variant={variant} disabled={state === "busy"} className={cn(danger && "border-brick text-brick")} onClick={() => (ask ? setState("asking") : void go())}>{state === "busy" ? labels.working : label}</Button>
      )}
      <p role="alert" className="mt-2 text-brick empty:hidden">{error && labels.errors[error]}</p>
    </div>
  );
}
