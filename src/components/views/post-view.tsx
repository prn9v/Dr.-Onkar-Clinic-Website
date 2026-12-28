import { PageHeader, ReviewLine } from "@/components/page-parts";
import type { Locale } from "@/i18n/routing";
import { text } from "@/lib/localize";
import type { Post } from "@/lib/types";

/** Plain text only: a line break starts a new paragraph, and no HTML from the editor is ever used. */
export function PostView({ post, locale }: { post: Post; locale: Locale }) {
  const title = text(post.name, locale) ?? "";
  return (
    <>
      <PageHeader title={title} lead={text(post.summary, locale)} crumbs={[{ href: `/blog/${post.slug}`, label: title }]} />
      <article className="container-page space-y-5 pb-20">
        <p className="whitespace-pre-line">{text(post.body, locale)}</p>
        <ReviewLine reviewedBy={post.reviewedBy} reviewedAt={post.reviewedAt} />
      </article>
    </>
  );
}
