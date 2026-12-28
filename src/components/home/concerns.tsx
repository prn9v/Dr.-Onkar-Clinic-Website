import { getTranslations } from "next-intl/server";
import { ConcernRows } from "@/components/concern-rows";

export async function Concerns() {
  const t = await getTranslations("concerns");
  return (
    <section aria-labelledby="concerns-title" className="section-space bg-sage">
      <div className="container-page grid gap-8 lg:grid-cols-[1fr_2.2fr] lg:gap-16">
        <h2 id="concerns-title">{t("title")}</h2>
        <ConcernRows />
      </div>
    </section>
  );
}
