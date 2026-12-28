"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminErrorCode } from "@/messages/admin";
import { Button } from "../ui/button";

type Labels = Record<"photo" | "help" | "upload" | "working" | "saved", string> & { errors: Record<AdminErrorCode, string> };

export function PhotoForm({ labels }: { labels: Labels }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "saved" | AdminErrorCode>("idle");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    setState("busy");
    const answer = await fetch("/api/admin/photo", { method: "POST", body }).then((r) => r.json() as Promise<{ ok: boolean; error?: AdminErrorCode }>).catch(() => ({ ok: false, error: undefined }));
    setState(answer.ok ? "saved" : (answer.error ?? "unavailable"));
    if (answer.ok) router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">{labels.help}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required aria-label={labels.photo} className="mt-2 block min-h-12 w-full max-w-md file:mr-4 file:min-h-12 file:rounded-control file:border file:border-solid file:border-tulsi file:bg-white file:px-4" /></label>
      <Button type="submit" variant="outline" disabled={state === "busy"}>{state === "busy" ? labels.working : labels.upload}</Button>
      <p role="alert" className="text-brick empty:hidden">{state in labels.errors && labels.errors[state as AdminErrorCode]}</p>
      <p role="status" className="empty:hidden">{state === "saved" && labels.saved}</p>
    </form>
  );
}
