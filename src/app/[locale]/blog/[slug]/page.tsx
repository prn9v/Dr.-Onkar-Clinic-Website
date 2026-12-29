import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/components/views/post-view";
import { pageLocale } from "@/i18n/page-locale";
import { routing } from "@/i18n/routing";
import { getPosts } from "@/lib/content";
import { isTranslated, text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/[locale]/blog/[slug]">;

export const generateStaticParams = async () => (await getPosts()).map(({ slug }) => ({ slug }));

async function findPost({ params }: Props) {
  const locale = await pageLocale(params);
  const { slug } = await params;
  const post = (await getPosts()).find((item) => item.slug === slug);
  if (!post) notFound();
  return { locale, post };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, post } = await findPost(props);
  return pageMetadata({
    locale, href: `/blog/${post.slug}`, title: text(post.name, locale) ?? "", description: text(post.summary, locale) ?? "",
    locales: routing.locales.filter((l) => isTranslated(post.body, l)),
  });
}

export default async function PostPage(props: Props) {
  const { locale, post } = await findPost(props);
  return <PostView post={post} locale={locale} />;
}
