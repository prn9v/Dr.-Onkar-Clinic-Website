import { CalendarCheck, Clock, MapPin, MessageCircle } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Flame, StarBackdrop, StarFrame } from "@/components/star";
import { TodayHours } from "@/components/today-hours";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getDoctor, getSettings } from "@/lib/content";
import { formatHours } from "@/lib/hours";
import { text } from "@/lib/localize";
import { isOfferActive } from "@/lib/publishing";

export async function Hero() {
  const [t, locale, settings, doctor] = await Promise.all([getTranslations(), getLocale(), getSettings(), getDoctor()]);
  const byDay = Array.from({ length: 7 }, (_, day) => {
    const hours = settings.weeklyHours.find((h) => h.day === day);
    return hours ? t("hours.today", { hours: formatHours(hours, locale) }) : t("hours.closedToday");
  });
  const first = settings.weeklyHours[0];
  const notices = [text(settings.holidayNotice, locale), isOfferActive(settings.openingOffer) && text(settings.openingOffer.text, locale)].filter(Boolean);
  return (
    <section className="relative isolate overflow-hidden">
      <div className="container-page grid items-center gap-10 pt-10 pb-16 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:pt-16 lg:pb-24">
        <div>
          {notices.map((notice) => <p key={String(notice)} className="mb-6 border-l-4 border-haldi pl-4">{notice}</p>)}
          <h1>{t("hero.title")}</h1>
          <p className="mt-5 text-muted">{t("hero.lead")}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild><Link href="/book"><CalendarCheck aria-hidden />{t("actions.book")}</Link></Button>
            <Button asChild variant="outline"><a href={settings.whatsappUrl}><MessageCircle aria-hidden />{t("actions.whatsapp")}</a></Button>
          </div>
          <ul className="mt-8 space-y-2 [&_svg]:mt-1.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-tulsi">
            <li className="flex gap-3"><MapPin aria-hidden />{text(settings.address, locale)}</li>
            <li className="flex gap-3">
              <Clock aria-hidden />
              <TodayHours byDay={byDay} weekly={first ? `${t("hours.days")}, ${formatHours(first, locale)}` : ""} />
            </li>
          </ul>
        </div>
        <div className="mx-auto w-full max-w-72 sm:max-w-80 lg:max-w-none">
          <Flame className="flame mx-auto mb-3 h-12 w-auto lg:h-16" />
          <div className="relative">
            <StarBackdrop className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[230%] max-w-none -translate-1/2 text-line" />
            <StarFrame id="hero-star">
              {doctor.photo && (
                <Image src={doctor.photo} alt={t("hero.photoAlt")} width={560} height={560} preload sizes="(width >= 64rem) 440px, 320px" className="size-full object-cover" />
              )}
            </StarFrame>
          </div>
          <p className="mt-5 text-center font-heading text-h3 leading-snug text-neem">{text(doctor.name, locale)}</p>
          <p className="mx-auto text-center text-small text-muted">{text(doctor.title, locale)}</p>
        </div>
      </div>
    </section>
  );
}
