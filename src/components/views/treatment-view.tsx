import { getTranslations } from "next-intl/server";
import { FactSections } from "@/components/fact-sections";
import { BookingAside, Notice, PageHeader, ReviewLine, TextSection } from "@/components/page-parts";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getConcerns } from "@/lib/content";
import { isTranslated, text } from "@/lib/localize";
import type { Treatment } from "@/lib/types";

/** Used by the public page and by the admin's preview. */
export async function TreatmentView({ treatment, locale }: { treatment: Treatment & { preview: boolean }; locale: Locale }) {
  const [t, concerns] = await Promise.all([getTranslations(), getConcerns()]);
  const name = text(treatment.name, locale) ?? "";
  const related = concerns.filter((c) => treatment.relatedConcerns?.includes(c.slug));
  return (
    <>
      <PageHeader title={name} lead={text(treatment.about, locale)} crumbs={[{ href: "/treatments", label: t("treatmentsPage.title") }, { href: `/treatments/${treatment.slug}`, label: name }]}>
        {treatment.preview && <Notice className="mt-6"><p>{t("common.draft")}</p></Notice>}
        {!treatment.preview && !isTranslated(treatment.whoShouldAvoid, locale) && <Notice className="mt-6"><p>{t("common.fallback")}</p></Notice>}
      </PageHeader>
      <div className="container-page grid gap-12 pb-20 lg:grid-cols-[1fr_20rem] lg:gap-20 lg:pb-28">
        <div className="space-y-12">
          <FactSections preview={treatment.preview} facts={[
            { title: t("treatmentsPage.avoid"), value: treatment.whoShouldAvoid },
            { title: t("treatmentsPage.suits"), value: treatment.suits },
            { title: t("treatmentsPage.duration"), value: treatment.duration },
            { title: t("treatmentsPage.steps"), value: treatment.steps },
            { title: t("treatmentsPage.afterwards"), value: treatment.afterwards },
            { title: t("treatmentsPage.price"), value: treatment.price },
          ]} />
          {related.length > 0 && (
            <TextSection title={t("treatmentsPage.related")}>
              <ul>{related.map((c) => <li key={c.slug}><Link href={`/concerns/${c.slug}`} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">{text(c.name, locale)}</Link></li>)}</ul>
            </TextSection>
          )}
          <Notice><p className="font-medium">{t("common.consultFirst")} {t("common.keepMedicines")}</p></Notice>
          <div className="space-y-2 border-t border-line pt-6">
            <ReviewLine reviewedBy={treatment.reviewedBy} reviewedAt={treatment.reviewedAt} />
            <p className="text-small text-muted">{t("footer.disclaimer")}</p>
          </div>
        </div>
        <BookingAside />
      </div>
    </>
  );
}
