import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InsideClinic } from "@/components/home/media";
import { FindUs } from "@/components/home/visit";
import { PageHeader } from "@/components/page-parts";
import { pageLocale } from "@/i18n/page-locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/clinic">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("clinicPage");
  return pageMetadata({ locale, href: "/clinic", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ClinicPage({ params }: PageProps<"/[locale]/clinic">) {
  await pageLocale(params);
  const t = await getTranslations();
  return (
    <>
      <PageHeader title={t("clinicPage.title")} lead={t("clinicPage.lead")} crumbs={[{ href: "/clinic", label: t("clinicPage.title") }]}>
        <p className="mt-5">{t("clinicPage.care")}</p>
        <p className="mt-5 text-muted">{t("doctor.background")}</p>
      </PageHeader>
      <InsideClinic />
      <section aria-labelledby="facilities" className="section-space bg-sage">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 id="facilities">{t("clinicPage.facilities")}</h2>
          <dl className="space-y-6">
            {(["panchakarma", "pulse", "guidance", "medicines"] as const).map((key) => (
              <div key={key} className="border-l-2 border-tulsi pl-5">
                <dt className="font-heading text-h3 leading-snug text-neem">{t(`treatmentsPage.services.${key}.title`)}</dt>
                <dd className="mt-1">{t(`treatmentsPage.services.${key}.text`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <FindUs />
    </>
  );
}
