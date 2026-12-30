"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { confirmBooking, holdSlot, resendCode } from "@/app/actions";
import type { Locale } from "@/i18n/routing";
import { slotLabel } from "@/lib/booking/label";
import { ADULT_AGE, detailsSchema, OTHER_CONCERN, type DetailsInput } from "@/lib/booking/schema";
import type { SlotView } from "@/lib/booking/slots";
import { cn } from "@/lib/utils";
import type messages from "@/messages/mr.json";
import { StarOutline } from "../star";
import { Button } from "../ui/button";
import { controlStyle, describedBy, Field } from "../ui/field";
import { SlotPicker } from "./slot-picker";

type Labels = (typeof messages)["booking"];
type ErrorKey = keyof Labels["errors"];

interface Props {
  locale: Locale;
  labels: Labels;
  concerns: { slug: string; name: string }[];
  privacyLink: React.ReactNode;
  /** No OTP: the patient sends the request to the clinic on WhatsApp. */
  manual: boolean;
  /** Given only when the clinic offers video consultations. */
  video?: { doctor: string; credentials: string[] };
}

type Step = "concern" | "visit" | "slot" | "details" | "otp";
const RESEND_SECONDS = 30;

function Progress({ step, steps, label }: { step: number; steps: Step[]; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <ol aria-hidden className="flex items-center gap-2">
        {steps.map((name, i) => (
          <li key={name} className="flex size-7 items-center justify-center">
            {i === step ? <StarOutline className="size-7 text-haldi" strokeWidth={3} /> : <span className={cn("size-3 rounded-full", i < step ? "bg-tulsi" : "bg-line")} />}
          </li>
        ))}
      </ol>
      <p className="text-small text-muted">{label}</p>
    </div>
  );
}

export function BookingForm({ locale, labels, concerns, privacyLink, manual, video }: Props) {
  const router = useRouter();
  // With only one kind of visit there is nothing to ask.
  const steps: Step[] = ["concern", ...(video ? ["visit" as const] : []), "slot", "details", ...(manual ? [] : ["otp" as const])];
  const [step, setStep] = useState(0);
  const current = steps[step];
  const [concern, setConcern] = useState<string>();
  const [startAt, setStartAt] = useState<string>();
  const [alternatives, setAlternatives] = useState<SlotView[]>();
  const [hold, setHold] = useState<{ token: string; testCode?: string }>();
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const form = useForm<DetailsInput, unknown, z.output<typeof detailsSchema>>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { patientName: "", age: "", mobile: "", forSomeoneElse: false, bookedBy: "", accompanyingAdult: "", marketing: false, mode: "clinic", videoConsent: false, website: "" },
  });
  const { register, formState: { errors, isSubmitting } } = form;
  const [forSomeoneElse, age, mode] = useWatch({ control: form.control, name: ["forSomeoneElse", "age", "mode"] });
  const isVideo = mode === "video";
  // Stays busy while the next page opens, so the button cannot be pressed twice.
  const busy = isSubmitting || sent;

  // Each step is a history entry, so the phone's own back button goes one step back and keeps the answers.
  const go = (name: Step) => {
    const next = steps.indexOf(name);
    moved.current = true;
    setError(undefined);
    window.history.pushState({ ...window.history.state, bookingStep: next }, "");
    setStep(next);
  };
  useEffect(() => {
    const onBack = (event: PopStateEvent) => {
      moved.current = true;
      setError(undefined);
      setStep(Number((event.state as { bookingStep?: number } | null)?.bookingStep ?? 0));
    };
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);
  useEffect(() => {
    if (!moved.current) return;
    top.current?.scrollIntoView({ block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const submitDetails = (event: React.FormEvent) => form.handleSubmit(async () => {
    setError(undefined);
    const result = await holdSlot({ concern, startAt, locale, details: form.getValues(), previousHold: hold?.token })
      .catch(() => ({ ok: false, error: "unavailable" }) as const);
    if (result.ok && "token" in result) {
      // The page that opens sees the mark and opens WhatsApp.
      setSent(true);
      router.replace(`/${locale}/booking/${result.token}#send`);
    } else if (result.ok) {
      setHold({ token: result.hold, testCode: result.testCode });
      go("otp");
    } else if (result.error === "taken") {
      setHold(undefined);
      setStartAt(undefined);
      setAlternatives(result.alternatives);
      go("slot");
    } else setError(labels.errors[result.error]);
  })(event);

  const title = current && { concern: labels.concernTitle, visit: labels.visitTitle, slot: labels.slotTitle, details: labels.detailsTitle, otp: labels.otpTitle }[current];
  const chooseMode = (next: "clinic" | "video") => {
    if (next !== mode) {
      form.setValue("mode", next);
      setStartAt(undefined); // video has its own days
      setAlternatives(undefined);
    }
    go("slot");
  };
  const chosen = startAt && <p className="mb-6 border-l-4 border-haldi bg-sage px-5 py-3">{labels.chosen}: <strong className="font-bold">{slotLabel(startAt, locale)}</strong>{isVideo && `, ${labels.visitVideo}`}</p>;
  const fieldError = (name: ErrorKey & keyof DetailsInput) => errors[name] && labels.errors[name];

  return (
    <div ref={top} className="max-w-2xl scroll-mt-4 sm:scroll-mt-28">
      <Progress step={step} steps={steps} label={labels.progress.replace("{number}", String(step + 1)).replace("{total}", String(steps.length))} />
      <h2 ref={heading} tabIndex={-1} className="mt-5 mb-6 outline-none">{title}</h2>

      {current === "concern" && (
        <ul className="space-y-3">
          {[...concerns, { slug: OTHER_CONCERN, name: labels.other }].map((item) => (
            <li key={item.slug}>
              <button
                type="button" aria-pressed={concern === item.slug} onClick={() => { setConcern(item.slug); go(video ? "visit" : "slot"); }}
                className={cn("flex min-h-16 w-full items-center justify-between gap-4 rounded-control border px-5 py-3 text-left hover:border-tulsi hover:bg-sage", concern === item.slug ? "border-2 border-tulsi bg-sage font-medium" : "border-muted bg-white")}
              >
                <span>{item.name}{item.slug === OTHER_CONCERN && <span className="block text-base font-normal text-muted">{labels.otherHint}</span>}</span>
                <ArrowRight aria-hidden className="shrink-0 text-tulsi" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {current === "visit" && video && (
        <div className="space-y-3">
          {([["clinic", labels.visitClinic], ["video", labels.visitVideo]] as const).map(([value, name]) => (
            <button
              key={value} type="button" onClick={() => chooseMode(value)} aria-describedby={value === "video" ? "about-video" : undefined}
              className="flex min-h-16 w-full items-center justify-between gap-4 rounded-control border border-muted bg-white px-5 py-3 text-left hover:border-tulsi hover:bg-sage"
            >
              <span>{name}{value === "video" && <span className="block text-base text-muted">{labels.visitVideoHint}</span>}</span>
              <ArrowRight aria-hidden className="shrink-0 text-tulsi" />
            </button>
          ))}
          <div id="about-video" className="border-l-4 border-haldi bg-sage px-5 py-4 text-base">
            <p>{labels.videoWith}: <strong>{video.doctor}</strong></p>
            {video.credentials.map((line) => <p key={line}>{line}</p>)}
            <p className="mt-3 font-medium">{labels.videoEmergency}</p>
            <p className="mt-2">{labels.videoClinic}</p>
          </div>
        </div>
      )}

      {current === "slot" && (
        <SlotPicker key={mode} endpoint={`/api/availability?mode=${mode}`} locale={locale} labels={labels} selected={startAt} alternatives={alternatives} onSelect={(slot) => { setStartAt(slot); setAlternatives(undefined); go("details"); }} />
      )}

      {current === "details" && (
        <form onSubmit={submitDetails} noValidate className="space-y-5">
          {chosen}
          <Field id="patient-name" label={labels.patientName} error={fieldError("patientName")}>
            <input {...register("patientName")} {...describedBy("patient-name", !!errors.patientName)} autoComplete="name" maxLength={80} required className={controlStyle} />
          </Field>
          <Field id="patient-age" label={labels.age} note={labels.ageHint} error={fieldError("age")}>
            <input {...register("age")} {...describedBy("patient-age", !!errors.age)} inputMode="numeric" maxLength={3} autoComplete="off" required className={cn(controlStyle, "max-w-32")} />
          </Field>
          {/^\d+$/.test(age.trim()) && Number(age) < ADULT_AGE && (
            <Field id="adult" label={labels.adult} note={labels.adultHint} error={fieldError("accompanyingAdult")}>
              <input {...register("accompanyingAdult")} {...describedBy("adult", !!errors.accompanyingAdult)} autoComplete="off" maxLength={80} required className={controlStyle} />
            </Field>
          )}
          <Field id="patient-mobile" label={labels.mobile} note={manual ? labels.mobileHintManual : labels.mobileHint} error={fieldError("mobile")}>
            <input {...register("mobile")} {...describedBy("patient-mobile", !!errors.mobile)} type="tel" inputMode="tel" autoComplete="tel" required className={controlStyle} />
          </Field>
          <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2">
            <input {...register("forSomeoneElse")} type="checkbox" className="mt-0.5 size-6 shrink-0 accent-tulsi" />{labels.someoneElse}
          </label>
          {forSomeoneElse && (
            <Field id="booked-by" label={labels.bookedBy} error={fieldError("bookedBy")}>
              <input {...register("bookedBy")} {...describedBy("booked-by", !!errors.bookedBy)} autoComplete="off" maxLength={80} required className={controlStyle} />
            </Field>
          )}
          {isVideo && (
            <div>
              <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2">
                <input {...register("videoConsent")} {...describedBy("video-consent", !!errors.videoConsent)} type="checkbox" required className="mt-0.5 size-6 shrink-0 accent-tulsi" />{labels.videoConsent}
              </label>
              {errors.videoConsent && <p id="video-consent-error" className="text-base text-brick">{labels.errors.videoConsent}</p>}
            </div>
          )}
          <div className="absolute -left-[9999px]" aria-hidden><label>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label></div>
          <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2 text-base">
            <input {...register("marketing")} type="checkbox" className="mt-0.5 size-6 shrink-0 accent-tulsi" />{labels.marketing}
          </label>
          <div className="text-small text-muted"><p>{labels.notice}</p>{privacyLink}</div>
          <div role="alert">{error && <p className="border-l-4 border-brick bg-sage px-4 py-3">{error}</p>}</div>
          {manual && <p>{labels.approvalManual}</p>}
          <Button type="submit" disabled={busy} className={cn("w-full", busy && "opacity-70")}>{busy ? labels.sending : manual ? <><MessageCircle aria-hidden />{labels.submitManual}</> : labels.submit}</Button>
        </form>
      )}

      {current === "otp" && hold && (
        <>
          {chosen}
          <OtpStep
            key={hold.token} labels={labels} hold={hold} mobile={form.getValues("mobile")}
            onConfirmed={(token) => router.replace(`/${locale}/booking/${token}`)}
            onRestart={() => { setHold(undefined); setStartAt(undefined); go("slot"); }}
          />
        </>
      )}

      {step > 0 && <button type="button" onClick={() => window.history.back()} className="mt-5 inline-flex min-h-12 items-center gap-2 text-tulsi-dark"><ArrowLeft aria-hidden className="size-5" />{labels.back}</button>}
    </div>
  );
}

interface OtpProps {
  labels: Labels;
  hold: { token: string; testCode?: string };
  mobile: string;
  onConfirmed: (token: string) => void;
  onRestart: () => void;
}

function OtpStep({ labels, hold, mobile, onConfirmed, onRestart }: OtpProps) {
  const [code, setCode] = useState("");
  const [testCode, setTestCode] = useState(hold.testCode);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ text: string; restart?: boolean }>();
  const [info, setInfo] = useState<string>();
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    setInfo(undefined);
    if (!/^\d{6}$/.test(code)) return setProblem({ text: labels.errors.code });
    setBusy(true);
    setProblem(undefined);
    const result = await confirmBooking(hold.token, code).catch(() => ({ ok: false, error: "unavailable" }) as const);
    // Stays busy while the confirmation page opens, so the button cannot be pressed twice.
    if (result.ok) return onConfirmed(result.token);
    setBusy(false);
    setProblem(result.error === "wrong"
      ? { text: labels.errors.wrong.replace("{left}", String(result.left)) }
      : { text: labels.errors[result.error], restart: result.error === "expired" });
  }

  async function resend() {
    setBusy(true);
    setProblem(undefined);
    const result = await resendCode(hold.token).catch(() => ({ ok: false, error: "unavailable" }) as const);
    setBusy(false);
    if (result.ok) {
      setTestCode(result.testCode);
      setCode("");
      setWait(RESEND_SECONDS);
      setInfo(labels.resent);
    } else setProblem({ text: labels.errors[result.error], restart: result.error === "expired" });
  }

  return (
    <form onSubmit={confirm} noValidate className="space-y-5">
      <p>{labels.otpText.replace("{mobile}", mobile)} {labels.otpHold}</p>
      <p className="mt-3">{labels.approval}</p>
      {testCode && <p className="border-l-4 border-haldi bg-sage px-5 py-3 font-medium" data-testid="test-code">{labels.testCode.replace("{code}", testCode)}</p>}
      <Field id="otp" label={labels.otpLabel}>
        <input
          {...describedBy("otp", !!problem)} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric" autoComplete="one-time-code" required className={cn(controlStyle, "max-w-56 text-h2 tracking-[0.3em]")}
        />
      </Field>
      <div role="alert" id="otp-error">
        {problem && (
          <div className="border-l-4 border-brick bg-sage px-4 py-3">
            <p>{problem.text}</p>
            {problem.restart && <Button variant="outline" className="mt-3 bg-rice" onClick={onRestart} type="button">{labels.chooseAgain}</Button>}
          </div>
        )}
      </div>
      <p role="status" className="empty:hidden">{info}</p>
      <Button type="submit" disabled={busy} className={cn("w-full", busy && "opacity-70")}>{busy ? labels.sending : labels.verify}</Button>
      <button type="button" disabled={wait > 0 || busy} onClick={resend} className="min-h-12 text-tulsi-dark underline underline-offset-4 disabled:text-muted disabled:no-underline">
        {wait > 0 ? labels.resendWait.replace("{seconds}", String(wait)) : labels.resend}
      </button>
    </form>
  );
}
