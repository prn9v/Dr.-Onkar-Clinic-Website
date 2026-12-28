import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EnquirySection } from "@/components/enquiry-section";
import { FindUs } from "@/components/home/visit";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { pageLocale } from "@/i18n/page-locale";
import { getSettings } from "@/lib/content";
import { clinicJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("contactPage");
  return pageMetadata({ locale, href: "/contact", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const locale = await pageLocale(params);
  const [t, settings] = await Promise.all([getTranslations(), getSettings()]);
  return (
    <>
      <JsonLd data={clinicJsonLd(settings, locale, `${t("clinic.name")} ${t("clinic.type")}`)} />
      <PageHeader title={t("contactPage.title")} lead={t("contactPage.lead")} crumbs={[{ href: "/contact", label: t("contactPage.title") }]}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild><a href={`tel:${settings.phoneE164}`}><Phone aria-hidden />{settings.phoneDisplay}</a></Button>
          <Button asChild variant="outline"><a href={settings.whatsappUrl}><MessageCircle aria-hidden />{t("actions.whatsapp")}</a></Button>
          <Button asChild variant="outline"><a href={`mailto:${settings.email}`}><Mail aria-hidden />{settings.email}</a></Button>
        </div>
        <p className="mt-8">{t("visit.book")} {t("visit.reports")}</p>
      </PageHeader>
      <EnquirySection kind="general" title={t("contactPage.formTitle")} />
      <FindUs parking />
    </>
  );
}
