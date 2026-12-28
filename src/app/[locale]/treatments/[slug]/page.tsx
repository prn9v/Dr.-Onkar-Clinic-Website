import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { TreatmentView } from "@/components/views/treatment-view";
import { pageLocale } from "@/i18n/page-locale";
import { routing } from "@/i18n/routing";
import { getTreatments, getTreatmentsWithPreview } from "@/lib/content";
import { isTranslated, text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/[locale]/treatments/[slug]">;

export const generateStaticParams = async () => (await getTreatments()).map(({ slug }) => ({ slug }));

async function findTreatment({ params }: Props) {
  const locale = await pageLocale(params);
  const { slug } = await params;
  const treatment = (await getTreatmentsWithPreview()).find((item) => item.slug === slug);
  if (!treatment) notFound();
  return { locale, treatment, name: text(treatment.name, locale) ?? "" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, treatment, name } = await findTreatment(props);
  const t = await getTranslations("treatmentsPage");
  return pageMetadata({
    locale, href: `/treatments/${treatment.slug}`, title: `${name} | ${t("metaTitle")}`, description: t("itemDescription", { name }),
    index: !treatment.preview, locales: routing.locales.filter((l) => isTranslated(treatment.whoShouldAvoid, l)),
  });
}

export default async function TreatmentPage(props: Props) {
  const { locale, treatment } = await findTreatment(props);
  return <TreatmentView treatment={treatment} locale={locale} />;
}
