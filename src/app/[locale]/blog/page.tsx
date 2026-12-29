import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/page-parts";
import { Link } from "@/i18n/navigation";
import { pageLocale } from "@/i18n/page-locale";
import { getPosts } from "@/lib/content";
import { text } from "@/lib/localize";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, posts] = await Promise.all([getTranslations("blog"), getPosts()]);
  return pageMetadata({ locale, href: "/blog", title: t("metaTitle"), description: t("metaDescription"), index: posts.length > 0 });
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const locale = await pageLocale(params);
  const [t, posts] = await Promise.all([getTranslations("blog"), getPosts()]);
  return (
    <>
      <PageHeader title={t("title")} lead={t("lead")} crumbs={[{ href: "/blog", label: t("title") }]} />
      <div className="container-page pb-20 lg:pb-28">
        {!posts.length && <p className="border-l-4 border-haldi bg-sage px-5 py-4">{t("empty")}</p>}
        <ul className="border-t border-line empty:hidden">
          {posts.map((post) => (
            <li key={post.slug} className="border-b border-line">
              <Link href={`/blog/${post.slug}`} className="group block py-6 hover:bg-sage">
                <h2 className="text-h3! group-hover:text-tulsi">{text(post.name, locale)}</h2>
                <p className="mt-2 text-muted">{text(post.summary, locale)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
