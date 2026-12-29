import { getTranslations } from "next-intl/server";
import { BookingAside, Notice, PageHeader, ReviewLine } from "@/components/page-parts";
import type { Locale } from "@/i18n/routing";
import { isTranslated, text } from "@/lib/localize";
import type { Post } from "@/lib/types";

/** Plain text only: a line break starts a new paragraph, and no HTML from the editor is ever used. */
export async function PostView({ post, locale }: { post: Post; locale: Locale }) {
  const t = await getTranslations();
  const title = text(post.name, locale) ?? "";
  return (
    <>
      <PageHeader title={title} lead={text(post.summary, locale)} crumbs={[{ href: "/blog", label: t("blog.title") }, { href: `/blog/${post.slug}`, label: title }]}>
        {!isTranslated(post.body, locale) && <Notice className="mt-6"><p>{t("common.fallback")}</p></Notice>}
      </PageHeader>
      <div className="container-page grid gap-12 pb-20 lg:grid-cols-[1fr_20rem] lg:gap-20 lg:pb-28">
        <article className="space-y-8">
          <p className="whitespace-pre-line">{text(post.body, locale)}</p>
          <Notice><p className="font-medium">{t("common.keepMedicines")}</p></Notice>
          <div className="space-y-2 border-t border-line pt-6">
            <ReviewLine reviewedBy={post.reviewedBy} reviewedAt={post.reviewedAt} />
            <p className="text-small text-muted">{t("footer.disclaimer")}</p>
          </div>
        </article>
        <BookingAside />
      </div>
    </>
  );
}
