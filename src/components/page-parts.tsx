import { CalendarCheck, ChevronRight, MessageCircle, TriangleAlert } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getDoctor, getSettings } from "@/lib/content";
import { text } from "@/lib/localize";
import { breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { JsonLd } from "./json-ld";
import { Button } from "./ui/button";

interface HeaderProps {
  title: string;
  lead?: string;
  /** This page last, without the home page. */
  crumbs: { href: string; label: string }[];
  children?: React.ReactNode;
}

export async function PageHeader({ title, lead, crumbs, children }: HeaderProps) {
  const [t, locale] = await Promise.all([getTranslations("common"), getLocale()]);
  const all = [{ href: "/", label: t("home") }, ...crumbs];
  return (
    <div className="container-page pt-6 pb-12 lg:pt-10 lg:pb-16">
      <JsonLd data={breadcrumbJsonLd(locale, all)} />
      <nav aria-label={t("breadcrumb")}>
        <ol className="flex flex-wrap items-center gap-x-1 text-small text-muted">
          {all.map((crumb, i) => (
            <li key={crumb.href} className="flex items-center gap-1">
              {i > 0 && <ChevronRight aria-hidden className="size-4" />}
              {i < all.length - 1
                ? <Link href={crumb.href} className="inline-flex min-h-12 items-center underline underline-offset-4 hover:text-tulsi">{crumb.label}</Link>
                : <span aria-current="page">{crumb.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="mt-4 lg:mt-6">{title}</h1>
      {lead && <p className="mt-5 text-h3 leading-[1.7] text-muted">{lead}</p>}
      {children}
    </div>
  );
}

export function Notice({ children, urgent = false, className }: { children: React.ReactNode; urgent?: boolean; className?: string }) {
  return <div className={cn("border-l-4 bg-sage px-5 py-4", urgent ? "border-brick" : "border-haldi", className)}>{children}</div>;
}

export function TextSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 lg:text-[2rem]!">{title}</h2>
      {children}
    </section>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return <ul className="max-w-[65ch] list-disc space-y-2 pl-6 marker:text-tulsi">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

export function UrgentCare({ title, lead, items }: { title: string; lead: string; items: string[] }) {
  return (
    <section className="rounded-card border-2 border-brick p-5 lg:p-7">
      <h2 className="flex items-start gap-3 lg:text-[2rem]!"><TriangleAlert aria-hidden className="mt-1.5 size-6 shrink-0 text-brick" />{title}</h2>
      <p className="mt-3 mb-4 font-medium">{lead}</p>
      <BulletList items={items} />
    </section>
  );
}

/** "Reviewed by" when the doctor has reviewed the page, and an honest note when not. */
export async function ReviewLine({ reviewedBy, reviewedAt }: { reviewedBy?: string; reviewedAt?: Date }) {
  const [t, format] = await Promise.all([getTranslations("common"), getFormatter()]);
  return (
    <p className="text-small text-muted">
      {reviewedBy && reviewedAt ? t("reviewed", { name: reviewedBy, date: format.dateTime(new Date(reviewedAt), { dateStyle: "long" }) }) : t("awaitingReview")}
    </p>
  );
}

/** Doctor and booking buttons beside the text of a health page. */
export async function BookingAside() {
  const [t, locale, doctor, settings] = await Promise.all([getTranslations(), getLocale(), getDoctor(), getSettings()]);
  return (
    <aside aria-labelledby="booking-aside" className="self-start rounded-card border border-line bg-sage p-6 lg:sticky lg:top-28">
      <h2 id="booking-aside" className="text-h3!">{t("common.bookTitle")}</h2>
      <p className="mt-3"><Link href={`/doctors/${doctor.slug}`} className="inline-flex min-h-12 items-center font-medium text-tulsi underline underline-offset-4">{text(doctor.name, locale)}</Link></p>
      <p className="text-small text-muted">{text(doctor.title, locale)}</p>
      <div className="mt-5 grid gap-3">
        <Button asChild><Link href="/book"><CalendarCheck aria-hidden />{t("actions.book")}</Link></Button>
        <Button asChild variant="outline"><a href={settings.whatsappUrl}><MessageCircle aria-hidden />{t("actions.whatsapp")}</a></Button>
      </div>
      <p className="mt-5 text-small">{t("visit.reports")}</p>
    </aside>
  );
}
