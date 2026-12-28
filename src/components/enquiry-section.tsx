import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPackages } from "@/lib/content";
import { text } from "@/lib/localize";
import { EnquiryForm, type EnquiryFormProps } from "./enquiry-form";

interface Props { kind: EnquiryFormProps["kind"]; title: string; lead?: string; defaultPackage?: string }

export async function EnquirySection({ kind, title, lead, defaultPackage }: Props) {
  const [t, locale, messages, packages] = await Promise.all([getTranslations("form"), getLocale(), getMessages(), getPackages()]);
  const { errors, ...labels } = messages.form;
  return (
    <section aria-labelledby="enquiry-title" className="section-space bg-sage">
      <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <h2 id="enquiry-title">{title}</h2>
          {lead && <p className="mt-4">{lead}</p>}
        </div>
        <EnquiryForm
          kind={kind} labels={labels} errors={errors} defaultPackage={defaultPackage}
          packages={packages.map((p) => ({ slug: p.slug, name: text(p.name, locale) ?? p.slug }))}
          notice={<><p>{t("notice")}</p><p><Link href="/privacy" className="inline-flex min-h-12 items-center underline underline-offset-4">{t("privacyLink")}</Link></p></>}
        />
      </div>
    </section>
  );
}
