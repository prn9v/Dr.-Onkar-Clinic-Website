"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "../ui/button";
import { controlStyle, Field } from "../ui/field";

type Labels = Record<"login" | "password" | "signIn" | "working" | "wrongLogin" | "tooMany", string>;

export function LoginForm({ labels }: { labels: Labels }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { login, password } = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true);
    setProblem(undefined);
    const result = await signIn("credentials", { login, password, redirect: false }).catch(() => undefined);
    // A full load, so that nothing from before the sign-in stays in the browser's memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (result?.ok && !result.error) return window.location.assign("/admin");
    setBusy(false);
    setProblem(result?.error === "rate" ? labels.tooMany : labels.wrongLogin);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field id="login" label={labels.login}><input id="login" name="login" autoComplete="username" autoCapitalize="none" required className={controlStyle} /></Field>
      <Field id="password" label={labels.password}><input id="password" name="password" type="password" autoComplete="current-password" required className={controlStyle} /></Field>
      <div role="alert">{problem && <p className="border-l-4 border-brick bg-sage px-4 py-3">{problem}</p>}</div>
      <Button type="submit" disabled={busy} className="w-full">{busy ? labels.working : labels.signIn}</Button>
    </form>
  );
}
