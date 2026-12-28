import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Note } from "@/components/admin/parts";
import { ConcernView } from "@/components/views/concern-view";
import { PackageView } from "@/components/views/package-view";
import { PostView } from "@/components/views/post-view";
import { TreatmentView } from "@/components/views/treatment-view";
import { routing } from "@/i18n/routing";
import { asRecord, findContent } from "@/lib/admin/content";
import { CONTENT_TYPES } from "@/lib/admin/content-fields";
import { adminPage } from "@/lib/admin/page";
import type { CarePackage, Concern, Post, Treatment } from "@/lib/types";

/** Shows the saved draft as it would look on the site. Only signed-in staff can open it. */
export default async function PreviewPage({ params, searchParams }: PageProps<"/admin/preview/[type]/[slug]">) {
  const { t } = await adminPage("draft");
  const [{ type: asked, slug }, { lang }] = await Promise.all([params, searchParams]);
  const locale = hasLocale(routing.locales, lang) ? lang : "mr";
  setRequestLocale(locale);
  const type = CONTENT_TYPES.find((c) => c === asked);
  const item = type && (await findContent(type, slug));
  if (!item) notFound();
  const record = { ...asRecord(type, item), preview: true };
  const detail = (record as unknown as Concern).detail;
  return (
    <NextIntlClientProvider locale={locale} messages={null}>
      <main id="main" lang={`${locale}-IN`} className="preview">
        <div className="container-page pt-4"><Note urgent>{t.preview}</Note></div>
        {type === "treatments" && <TreatmentView treatment={record as unknown as Treatment & { preview: boolean }} locale={locale} />}
        {type === "packages" && <PackageView item={record as unknown as CarePackage & { preview: boolean }} locale={locale} />}
        {type === "posts" && <PostView post={record as unknown as Post} locale={locale} />}
        {type === "concerns" && (detail ? <ConcernView concern={record as unknown as Concern} detail={detail} locale={locale} /> : <p className="container-page py-10">{t.errors.incomplete} {t.fields.intro}, {t.fields.urgent}</p>)}
      </main>
    </NextIntlClientProvider>
  );
}
