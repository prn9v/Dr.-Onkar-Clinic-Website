import Link from "next/link";
import { approveBooking, rejectBooking, settleMessage } from "@/app/admin/actions";
import type { BookingRow, messagesToSend } from "@/lib/admin/appointments";
import { isManual } from "@/lib/booking/manual";
import { formatTime } from "@/lib/hours";
import { indiaTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { AdminLang, AdminText } from "@/messages/admin";
import { Button } from "../ui/button";
import { controlStyle } from "../ui/field";
import { ActionButton } from "./action-button";

export function Section({ title, count, children, className }: { title: string; count?: number; children: React.ReactNode; className?: string }) {
  return <section className={cn("mt-10", className)}><h2 className="mb-4">{title}{count !== undefined && <span className="text-muted"> ({count})</span>}</h2>{children}</section>;
}

export const Tag = ({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "good" | "warn" }) => (
  <span className={cn("inline-block rounded-full border px-3 text-small", tone === "good" ? "border-tulsi bg-sage text-tulsi-dark" : tone === "warn" ? "border-brick text-brick" : "border-line text-muted")}>{children}</span>
);

export const Note = ({ children, urgent }: { children: React.ReactNode; urgent?: boolean }) => <div className={cn("border-l-4 bg-sage px-4 py-3", urgent ? "border-brick" : "border-haldi")}>{children}</div>;

export const waLink = (mobile: string) => `https://wa.me/${mobile.replace("+", "")}`;

export function ContactLinks({ mobile, t }: { mobile: string; t: AdminText }) {
  const style = "inline-flex min-h-12 items-center font-medium text-tulsi underline underline-offset-4";
  return <p className="flex flex-wrap gap-x-5"><a href={`tel:${mobile}`} className={style}>{t.call} {mobile}</a><a href={waLink(mobile)} target="_blank" rel="noreferrer" className={style}>{t.whatsapp}</a></p>;
}

export const concernLabel = (booking: BookingRow, lang: AdminLang, t: AdminText) => booking.concernName?.[lang] ?? booking.concernName?.mr ?? t.other;

/** Holds are never listed. */
export const shownStatus = (booking: BookingRow) => booking.status as Exclude<BookingRow["status"], "held" | "expired">;
export const isOff = (booking: BookingRow) => booking.status === "cancelled" || booking.status === "rejected";

export function Decision({ booking, t }: { booking: BookingRow; t: AdminText }) {
  const [id, startAt] = [booking._id.toString(), booking.startAt.toISOString()];
  return (
    <div className="flex flex-wrap gap-3">
      <ActionButton action={approveBooking.bind(null, id, startAt)} label={t.approveRequest} labels={t} variant="primary" />
      <ActionButton action={rejectBooking.bind(null, id, startAt)} label={t.rejectRequest} ask={`${t.sure} ${isManual() ? t.rejectNoteManual : t.rejectNote}`} danger labels={t} />
    </div>
  );
}

/** Manual mode: the site has written these, and a person sends them. */
export function MessagesToSend({ messages, t }: { messages: Awaited<ReturnType<typeof messagesToSend>>; t: AdminText }) {
  if (!messages.length) return null;
  return (
    <Section title={t.toSend} count={messages.length}>
      <p className="mb-4 text-muted">{t.toSendHelp}</p>
      <ul className="space-y-4">
        {messages.map(({ id, kind, booking, link }) => (
          <li key={id} className="rounded-card border-2 border-tulsi p-4">
            <p><strong>{booking.patient?.name}</strong>, {t.messageKinds[kind]}, {booking.reference}</p>
            <div className="mt-3 flex flex-wrap gap-3"><Button asChild><a href={link} target="_blank" rel="noopener noreferrer">{t.openWhatsapp}</a></Button><ActionButton action={settleMessage.bind(null, id)} label={t.sentIt} labels={t} /></div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function BookingList({ bookings, lang, t }: { bookings: BookingRow[]; lang: AdminLang; t: AdminText }) {
  if (!bookings.length) return <p className="text-muted">{t.none}</p>;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {bookings.map((b) => (
        <li key={b._id.toString()}>
          <Link href={`/admin/bookings/${b._id.toString()}`} className={cn("grid min-h-16 grid-cols-[6.5rem_1fr] items-center gap-x-3 py-3 hover:bg-sage", isOff(b) && "text-muted line-through")}>
            <span className="font-bold">{formatTime(indiaTime(b.startAt), lang)}</span>
            <span>{b.patient?.name} <span className="text-base text-muted">({b.patient?.age})</span><span className="block text-base text-muted">{b.mode === "video" && `${t.modeVideo}, `}{concernLabel(b, lang, t)}{b.status !== "confirmed" && `, ${t[shownStatus(b)]}`}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type InputProps = React.ComponentProps<"input"> & { label: string };

export function Input({ label, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name;
  return <div className={className}><label htmlFor={inputId} className="font-medium">{label}</label><input id={inputId} {...props} className={controlStyle} /></div>;
}

export function Select({ label, options, className, ...props }: React.ComponentProps<"select"> & { label: string; options: [value: string, label: string][] }) {
  return <div className={className}><label htmlFor={props.id ?? props.name} className="font-medium">{label}</label><select id={props.name} {...props} className={controlStyle}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></div>;
}

export const Check = ({ label, ...props }: InputProps) => (
  <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2"><input type="checkbox" {...props} className="mt-0.5 size-6 shrink-0 accent-tulsi" /><span>{label}</span></label>
);

/** One short text in the three languages. Only Marathi can be required. */
export function LocalizedInput({ name, label, value, required, t }: { name: string; label: string; value?: Partial<Record<"mr" | "hi" | "en", string>>; required?: boolean; t: AdminText }) {
  return (
    <fieldset>
      <legend className="font-medium">{label}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {([["mr", t.marathi], ["hi", t.hindi], ["en", t.english]] as const).map(([lang, text]) => (
          <div key={lang}><label htmlFor={`${name}.${lang}`} className="text-small text-muted">{text}</label><input id={`${name}.${lang}`} name={`${name}.${lang}`} lang={lang} defaultValue={value?.[lang] ?? ""} required={required && lang === "mr"} className={controlStyle} /></div>
        ))}
      </div>
    </fieldset>
  );
}
