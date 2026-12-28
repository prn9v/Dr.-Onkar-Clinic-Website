import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { BookingAside, BulletList, Notice, PageHeader, ReviewLine, TextSection, UrgentCare } from "@/components/page-parts";
import { Accordion } from "@/components/ui/accordion";
import { Link } from "@/i18n/navigation";
import { pageLocale } from "@/i18n/page-locale";
import { routing } from "@/i18n/routing";
import { getConcerns, getTreatments } from "@/lib/content";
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
  const detail = concern.detail[locale] ?? concern.detail.mr;
  return { locale, concern, detail, name: text(concern.name, locale) ?? "" };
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
  const { locale, concern, detail, name } = await findConcern(props);
  const [t, treatments] = await Promise.all([getTranslations(), getTreatments()]);
  const related = treatments.filter((item) => item.relatedConcerns?.includes(concern.slug));
  return (
    <>
      <PageHeader title={name} lead={text(concern.covers, locale)} crumbs={[{ href: "/concerns", label: t("concernsPage.title") }, { href: `/concerns/${concern.slug}`, label: name }]} />
      <div className="container-page grid gap-12 pb-20 lg:grid-cols-[1fr_20rem] lg:gap-20 lg:pb-28">
        <div className="space-y-12">
          {!isTranslated(concern.detail, locale) && <Notice><p>{t("common.fallback")}</p></Notice>}
          <TextSection title={t("concernsPage.about")}><p>{detail.intro}</p></TextSection>
          <TextSection title={t("concernsPage.signs")}><BulletList items={detail.signs} /></TextSection>
          <UrgentCare title={t("concernsPage.urgent")} lead={t("concernsPage.urgentLead")} items={detail.urgent} />
          <TextSection title={t("concernsPage.assess")}><p>{t("care.steps.assess.text")}</p></TextSection>
          <TextSection title={t("concernsPage.options")}>
            <p>{detail.options}</p>
            {related.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-x-6">
                {related.map((item) => <li key={item.slug}><Link href={`/treatments/${item.slug}`} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">{text(item.name, locale)}</Link></li>)}
              </ul>
            )}
            <Notice className="mt-5"><p className="font-medium">{t("common.keepMedicines")}</p></Notice>
          </TextSection>
          <TextSection title={t("concernsPage.routine")}><BulletList items={detail.routine} /></TextSection>
          <TextSection title={t("common.faq")}><Accordion items={detail.faqs.map((faq) => ({ id: faq.q, title: faq.q, text: faq.a }))} /></TextSection>
          <div className="space-y-2 border-t border-line pt-6">
            <ReviewLine reviewedBy={concern.reviewedBy} reviewedAt={concern.reviewedAt} />
            <p className="text-small text-muted">{t("footer.disclaimer")}</p>
          </div>
        </div>
        <BookingAside />
      </div>
    </>
  );
}
