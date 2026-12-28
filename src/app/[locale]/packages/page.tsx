import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EnquirySection } from "@/components/enquiry-section";
import { Notice, PageHeader } from "@/components/page-parts";
import { Link } from "@/i18n/navigation";
import { pageLocale } from "@/i18n/page-locale";
import { getPackagesWithPreview } from "@/lib/content";
import { text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/packages">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("packagesPage");
  return pageMetadata({ locale, href: "/packages", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function PackagesPage({ params }: PageProps<"/[locale]/packages">) {
  const locale = await pageLocale(params);
  const [t, packages] = await Promise.all([getTranslations(), getPackagesWithPreview()]);
  return (
    <>
      <PageHeader title={t("packagesPage.title")} lead={t("packagesPage.lead")} crumbs={[{ href: "/packages", label: t("packagesPage.title") }]}>
        <Notice className="mt-8"><p className="font-medium">{t("common.consultFirst")}</p></Notice>
      </PageHeader>
      <div className="container-page pb-16 lg:pb-24">
        {packages.length === 0 ? <p>{t("packagesPage.empty")}</p> : (
          <ul className="border-t border-line">
            {packages.map((item) => (
              <li key={item.slug} className="border-b border-line">
                <Link href={`/packages/${item.slug}`} className="flex min-h-20 items-center justify-between gap-5 py-5 hover:text-tulsi">
                  <span>
                    <span className="block font-heading text-h3 leading-snug text-neem">{text(item.name, locale)}</span>
                    <span className="text-muted">{t("packagesPage.days", { days: item.days })}, {text(item.price, locale) ?? t("packagesPage.askPrice")}</span>
                    {item.preview && <span className="block text-small text-brick">{t("common.draft")}</span>}
                  </span>
                  <ArrowRight aria-hidden className="shrink-0 text-tulsi" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <EnquirySection kind="package" title={t("packagesPage.enquire")} lead={t("packagesPage.enquireText")} />
    </>
  );
}
