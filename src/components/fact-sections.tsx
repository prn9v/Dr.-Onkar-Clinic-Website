import { getLocale, getTranslations } from "next-intl/server";
import { text } from "@/lib/localize";
import type { Localized } from "@/lib/types";
import { TextSection } from "./page-parts";

/** Shows a section for each filled field. A draft preview also shows the empty ones, as a list of what is missing. */
export async function FactSections({ facts, preview }: { facts: { title: string; value?: Localized }[]; preview: boolean }) {
  const [t, locale] = await Promise.all([getTranslations("common"), getLocale()]);
  return facts.map(({ title, value }) => {
    const content = text(value, locale);
    if (!content && !preview) return null;
    return (
      <TextSection key={title} title={title}>
        <p className={content ? "whitespace-pre-line" : "text-brick"}>{content ?? t("toConfirm")}</p>
      </TextSection>
    );
  });
}
