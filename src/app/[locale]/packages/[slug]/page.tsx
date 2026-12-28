import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { EnquirySection } from "@/components/enquiry-section";
import { FactSections } from "@/components/fact-sections";
import { Notice, PageHeader } from "@/components/page-parts";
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
  const { locale, item, name } = await findPackage(props);
  const t = await getTranslations();
  return (
    <>
      <PageHeader title={name} lead={t("packagesPage.days", { days: item.days })} crumbs={[{ href: "/packages", label: t("packagesPage.title") }, { href: `/packages/${item.slug}`, label: name }]}>
        <Notice className="mt-6"><p className="font-medium">{t("common.consultFirst")}</p></Notice>
        {item.preview && <Notice className="mt-3"><p>{t("common.draft")}</p></Notice>}
        {!item.preview && !isTranslated(item.whoShouldAvoid, locale) && <Notice className="mt-3"><p>{t("common.fallback")}</p></Notice>}
      </PageHeader>
      <div className="container-page grid gap-10 pb-16 lg:grid-cols-2 lg:gap-x-20 lg:pb-28">
        <FactSections preview={item.preview} facts={[
          { title: t("packagesPage.avoid"), value: item.whoShouldAvoid },
          { title: t("packagesPage.suits"), value: item.suits },
          { title: t("packagesPage.schedule"), value: item.schedule },
          { title: t("packagesPage.included"), value: item.included },
          { title: t("packagesPage.preparation"), value: item.preparation },
          { title: t("packagesPage.aftercare"), value: item.aftercare },
        ]} />
        <section>
          <h2 className="mb-4 lg:text-[2rem]!">{t("packagesPage.price")}</h2>
          <p>{text(item.price, locale) ?? t("packagesPage.askPrice")}</p>
        </section>
      </div>
      <EnquirySection kind="package" title={t("packagesPage.enquire")} lead={t("packagesPage.enquireText")} defaultPackage={item.preview ? undefined : item.slug} />
    </>
  );
}
