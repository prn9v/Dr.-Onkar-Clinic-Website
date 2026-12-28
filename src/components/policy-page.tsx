import { getLocale, getTranslations } from "next-intl/server";
import { policies } from "@/data/policies";
import { getSettings } from "@/lib/content";
import { Notice, PageHeader, TextSection } from "./page-parts";

export async function PolicyPage({ name }: { name: keyof typeof policies }) {
  const [t, locale, settings] = await Promise.all([getTranslations(), getLocale(), getSettings()]);
  const policy = policies[name][locale];
  return (
    <>
      <PageHeader title={policy.title} lead={policy.intro} crumbs={[{ href: `/${name}`, label: policy.title }]}>
        <Notice className="mt-6"><p className="font-medium">{t("policy.draft")}</p></Notice>
      </PageHeader>
      <div className="container-page space-y-10 pb-20 lg:pb-28">
        {policy.sections.map((section) => (
          <TextSection key={section.title} title={section.title}>{section.text.map((p) => <p key={p} className="mb-3">{p}</p>)}</TextSection>
        ))}
        <TextSection title={t("footer.contact")}>
          <p><a href={`tel:${settings.phoneE164}`} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">{settings.phoneDisplay}</a></p>
          <p><a href={`mailto:${settings.email}`} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">{settings.email}</a></p>
        </TextSection>
      </div>
    </>
  );
}
