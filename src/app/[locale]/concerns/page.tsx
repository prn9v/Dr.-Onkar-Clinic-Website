import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConcernRows } from "@/components/concern-rows";
import { PageHeader } from "@/components/page-parts";
import { pageLocale } from "@/i18n/page-locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/concerns">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations("concernsPage");
  return pageMetadata({ locale, href: "/concerns", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ConcernsPage({ params }: PageProps<"/[locale]/concerns">) {
  await pageLocale(params);
  const t = await getTranslations("concernsPage");
  return (
    <>
      <PageHeader title={t("title")} lead={t("lead")} crumbs={[{ href: "/concerns", label: t("title") }]} />
      <section className="bg-sage py-12 lg:py-20"><div className="container-page"><ConcernRows /></div></section>
    </>
  );
}
