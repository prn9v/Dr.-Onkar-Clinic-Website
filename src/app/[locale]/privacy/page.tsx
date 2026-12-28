import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { policies } from "@/data/policies";
import { pageLocale } from "@/i18n/page-locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const { title, intro } = policies.privacy[locale];
  // Not indexed until a lawyer has approved the text.
  return pageMetadata({ locale, href: "/privacy", title, description: intro, index: false });
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  await pageLocale(params);
  return <PolicyPage name="privacy" />;
}
