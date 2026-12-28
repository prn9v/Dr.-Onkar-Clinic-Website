"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { submitEnquiry } from "@/app/actions";
import { enquirySchema, type EnquiryInput, type EnquiryResult } from "@/lib/enquiry";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

type ErrorKey = "name" | "mobile" | "consent" | Extract<EnquiryResult, { ok: false }>["error"];
type LabelKey =
  | "name" | "mobile" | "mobileHint" | "city" | "startDate" | "optional" | "package" | "packageAny"
  | "consent" | "submit" | "sending" | "successTitle" | "successText";

export interface EnquiryFormProps {
  kind: EnquiryInput["kind"];
  labels: Record<LabelKey, string>;
  errors: Record<ErrorKey, string>;
  packages: { slug: string; name: string }[];
  defaultPackage?: string;
  /** Privacy notice, rendered on the server. */
  notice: React.ReactNode;
}

const control = "mt-1 block min-h-[52px] w-full rounded-control border border-muted bg-white px-4 text-body aria-invalid:border-2 aria-invalid:border-brick";

function Field({ id, label, note, error, children }: { id: string; label: string; note?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}{note && <span className="font-normal text-muted"> ({note})</span>}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-base text-brick">{error}</p>}
    </div>
  );
}

export function EnquiryForm({ kind, labels, errors: messages, packages, defaultPackage = "", notice }: EnquiryFormProps) {
  const [result, setResult] = useState<EnquiryResult>();
  const success = useRef<HTMLDivElement>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EnquiryInput, unknown, z.output<typeof enquirySchema>>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { kind, name: "", mobile: "", city: "", startDate: "", packageSlug: defaultPackage, website: "" },
  });

  useEffect(() => { if (result?.ok) success.current?.focus(); }, [result]);

  const onSubmit = handleSubmit(async (values) => {
    setResult(undefined);
    // Losing the connection rejects the call. The answers stay in the form.
    setResult(await submitEnquiry(values).catch((): EnquiryResult => ({ ok: false, error: "unavailable" })));
  });

  if (result?.ok) {
    return (
      <div ref={success} tabIndex={-1} role="status" className="rounded-card border-2 border-tulsi bg-rice p-6">
        <h3>{labels.successTitle}</h3>
        <p className="mt-2">{labels.successText}</p>
      </div>
    );
  }

  const describe = (id: string, invalid: boolean) => ({ id, "aria-invalid": invalid, "aria-describedby": invalid ? `${id}-error` : undefined });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field id="enquiry-name" label={labels.name} error={errors.name && messages.name}>
        <input {...register("name")} {...describe("enquiry-name", !!errors.name)} autoComplete="name" maxLength={80} required className={control} />
      </Field>
      <Field id="enquiry-mobile" label={labels.mobile} note={labels.mobileHint} error={errors.mobile && messages.mobile}>
        <input {...register("mobile")} {...describe("enquiry-mobile", !!errors.mobile)} type="tel" inputMode="tel" autoComplete="tel" required className={control} />
      </Field>
      <Field id="enquiry-city" label={labels.city} note={labels.optional}>
        <input {...register("city")} id="enquiry-city" autoComplete="address-level2" maxLength={60} className={control} />
      </Field>
      {kind === "package" && (
        <>
          <Field id="enquiry-date" label={labels.startDate} note={labels.optional}>
            <input {...register("startDate")} id="enquiry-date" type="date" className={control} />
          </Field>
          {packages.length > 0 && (
            <Field id="enquiry-package" label={labels.package}>
              <select {...register("packageSlug")} id="enquiry-package" className={control}>
                <option value="">{labels.packageAny}</option>
                {packages.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
              </select>
            </Field>
          )}
        </>
      )}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>Website<input {...register("website")} tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div>
        <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2">
          <input {...register("consent")} {...describe("enquiry-consent", !!errors.consent)} type="checkbox" required className="mt-0.5 size-6 shrink-0 accent-tulsi" />
          {labels.consent}
        </label>
        {errors.consent && <p id="enquiry-consent-error" className="text-base text-brick">{messages.consent}</p>}
      </div>
      <div className="text-small text-muted">{notice}</div>
      <div role="alert">{result && !result.ok && <p className="border-l-4 border-brick bg-rice px-4 py-3">{messages[result.error]}</p>}</div>
      <Button type="submit" disabled={isSubmitting} className={cn("w-full sm:w-auto", isSubmitting && "opacity-70")}>{isSubmitting ? labels.sending : labels.submit}</Button>
    </form>
  );
}
