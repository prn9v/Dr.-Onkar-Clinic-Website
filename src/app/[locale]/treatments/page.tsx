import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Notice, PageHeader } from "@/components/page-parts";
import { Link } from "@/i18n/navigation";
import { pageLocale } from "@/i18n/page-locale";
import { getTreatmentsWithPreview } from "@/lib/content";
import { text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

const SERVICES = ["consultation", "pulse", "panchakarma", "guidance", "medicines"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/treatments">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("treatmentsPage");
  return pageMetadata({ locale, href: "/treatments", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function TreatmentsPage({ params }: PageProps<"/[locale]/treatments">) {
  const locale = await pageLocale(params);
  const [t, treatments] = await Promise.all([getTranslations(), getTreatmentsWithPreview()]);
  return (
    <>
      <PageHeader title={t("treatmentsPage.title")} lead={t("treatmentsPage.lead")} crumbs={[{ href: "/treatments", label: t("treatmentsPage.title") }]} />
      <section aria-labelledby="services" className="container-page pb-16 lg:pb-28">
        <h2 id="services">{t("treatmentsPage.offer")}</h2>
        <dl className="mt-8 border-t border-line">
          {SERVICES.map((key) => (
            <div key={key} className="grid gap-1 border-b border-line py-5 lg:grid-cols-[1fr_2fr] lg:gap-12">
              <dt className="font-heading text-h3 leading-snug text-neem">{t(`treatmentsPage.services.${key}.title`)}</dt>
              <dd className="text-muted">{t(`treatmentsPage.services.${key}.text`)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="therapies" className="on-dark section-space bg-neem text-sage">
        <div className="container-page">
          <h2 id="therapies">{t("treatmentsPage.therapies")}</h2>
          <p className="mt-4">{t("common.consultFirst")}</p>
          {treatments.length === 0 ? <p className="mt-6 border-l-2 border-haldi pl-5">{t("treatmentsPage.empty")}</p> : (
            <ul className="mt-8 grid gap-x-12 border-t border-tulsi sm:grid-cols-2">
              {treatments.map((item) => (
                <li key={item.slug} className="border-b border-tulsi">
                  <Link href={`/treatments/${item.slug}`} className="flex min-h-16 items-center justify-between gap-4 py-4 hover:text-white">
                    <span className="font-heading text-h3 leading-snug text-rice">{text(item.name, locale)}</span><ArrowRight aria-hidden className="shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {treatments.some((item) => item.preview) && <Notice className="mt-8 text-ink"><p>{t("common.draft")}</p></Notice>}
        </div>
      </section>
    </>
  );
}
