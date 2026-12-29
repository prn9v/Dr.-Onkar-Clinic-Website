import { CalendarCheck, FileText, IndianRupee, Navigation } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { ClinicMap } from "@/components/clinic-map";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getSettings } from "@/lib/content";
import { formatHours } from "@/lib/hours";
import { text } from "@/lib/localize";

export async function Visit() {
  const t = await getTranslations("visit");
  const faq = (["family", "medicines", "tests", "panchakarma"] as const).map((id) => ({ id, title: t(`faq.${id}.q`), text: t(`faq.${id}.a`) }));
  return (
    <section aria-labelledby="visit-title" className="section-space bg-sage">
      <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="visit-title">{t("title")}</h2>
          <ul className="mt-8 space-y-6 [&_svg]:mt-1 [&_svg]:shrink-0 [&_svg]:text-tulsi">
            <li className="flex gap-4"><CalendarCheck aria-hidden /><p className="font-medium">{t("book")}</p></li>
            <li className="flex gap-4"><FileText aria-hidden /><p className="font-medium">{t("reports")}</p></li>
            <li className="flex gap-4"><IndianRupee aria-hidden /><p>{t("fee")}</p></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-5">{t("faqTitle")}</h3>
          <Accordion heading="h4" items={faq} />
        </div>
      </div>
    </section>
  );
}

export async function FindUs({ parking = false }: { parking?: boolean }) {
  const [t, locale, settings] = await Promise.all([getTranslations(), getLocale(), getSettings()]);
  const query = encodeURIComponent(settings.mapQuery);
  const hours = settings.weeklyHours[0];
  const closedOnSunday = !settings.weeklyHours.some((h) => h.day === 0);
  return (
    <section aria-labelledby="find-title" className="section-space">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <h2 id="find-title">{t("find.title")}</h2>
          <dl className="mt-6 space-y-5 [&_dt]:text-small [&_dt]:text-muted">
            <div><dt>{t("find.address")}</dt><dd>{text(settings.address, locale)}</dd></div>
            <div>
              <dt>{t("find.hours")}</dt>
              {hours && <dd>{t("hours.days")}, {formatHours(hours, locale)}</dd>}
              {closedOnSunday && <dd>{t("hours.sunday")}</dd>}
              {settings.holidayNotice && <dd className="mt-2 border-l-4 border-haldi pl-3">{text(settings.holidayNotice, locale)}</dd>}
            </div>
            {parking && <div><dt>{t("contactPage.parking")}</dt><dd>{t("contactPage.parkingText")}</dd></div>}
            <div><dt>{t("find.phone")}</dt><dd><a href={`tel:${settings.phoneE164}`} className="inline-flex min-h-12 items-center font-medium text-tulsi underline underline-offset-4">{settings.phoneDisplay}</a></dd></div>
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild><Link href="/book"><CalendarCheck aria-hidden />{t("actions.book")}</Link></Button>
            <Button asChild variant="outline"><a href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}><Navigation aria-hidden />{t("actions.directions")}</a></Button>
          </div>
        </div>
        <ClinicMap src={`https://www.google.com/maps?q=${query}&output=embed`} labels={{ show: t("find.showMap"), note: t("find.mapNote"), title: t("find.mapTitle") }} />
      </div>
    </section>
  );
}
