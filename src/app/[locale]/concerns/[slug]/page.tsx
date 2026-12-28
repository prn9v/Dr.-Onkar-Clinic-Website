import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ConcernView } from "@/components/views/concern-view";
import { pageLocale } from "@/i18n/page-locale";
import { routing } from "@/i18n/routing";
import { getConcerns } from "@/lib/content";
import { isTranslated, text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/[locale]/concerns/[slug]">;

export const generateStaticParams = async () => (await getConcerns()).map(({ slug }) => ({ slug }));

/** Public concerns only, so the address of a held condition is an ordinary 404. */
async function findConcern({ params }: Props) {
  const locale = await pageLocale(params);
  const { slug } = await params;
  const concern = (await getConcerns()).find((c) => c.slug === slug);
  if (!concern?.detail) notFound();
  return { locale, concern, detail: concern.detail, name: text(concern.name, locale) ?? "" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, concern, name } = await findConcern(props);
  const t = await getTranslations("concernsPage");
  return pageMetadata({
    locale, href: `/concerns/${concern.slug}`, title: t("itemTitle", { name }), description: t("itemDescription", { name }),
    locales: routing.locales.filter((l) => isTranslated(concern.detail, l)),
  });
}

export default async function ConcernPage(props: Props) {
  const { locale, concern, detail } = await findConcern(props);
  return <ConcernView concern={concern} detail={detail} locale={locale} />;
}
