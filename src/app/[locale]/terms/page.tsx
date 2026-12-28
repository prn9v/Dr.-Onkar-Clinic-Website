import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { policies } from "@/data/policies";
import { pageLocale } from "@/i18n/page-locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const { title, intro } = policies.terms[locale];
  // Not indexed until a lawyer has approved the text.
  return pageMetadata({ locale, href: "/terms", title, description: intro, index: false });
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  await pageLocale(params);
  return <PolicyPage name="terms" />;
}
