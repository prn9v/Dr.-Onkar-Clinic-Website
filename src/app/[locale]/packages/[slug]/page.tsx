import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { EnquirySection } from "@/components/enquiry-section";
import { PackageView } from "@/components/views/package-view";
import { pageLocale } from "@/i18n/page-locale";
import { routing } from "@/i18n/routing";
import { getPackages, getPackagesWithPreview } from "@/lib/content";
import { isTranslated, text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/[locale]/packages/[slug]">;

export const generateStaticParams = async () => (await getPackages()).map(({ slug }) => ({ slug }));

async function findPackage({ params }: Props) {
  const locale = await pageLocale(params);
  const { slug } = await params;
  const item = (await getPackagesWithPreview()).find((p) => p.slug === slug);
  if (!item) notFound();
  return { locale, item, name: text(item.name, locale) ?? "" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, item, name } = await findPackage(props);
  const t = await getTranslations("packagesPage");
  return pageMetadata({
    locale, href: `/packages/${item.slug}`, title: `${name} | ${t("metaTitle")}`, description: t("itemDescription", { name }),
    index: !item.preview, locales: routing.locales.filter((l) => isTranslated(item.whoShouldAvoid, l)),
  });
}

export default async function PackagePage(props: Props) {
  const { locale, item } = await findPackage(props);
  const t = await getTranslations("packagesPage");
  return (
    <>
      <PackageView item={item} locale={locale} />
      <EnquirySection kind="package" title={t("enquire")} lead={t("enquireText")} defaultPackage={item.preview ? undefined : item.slug} />
    </>
  );
}
