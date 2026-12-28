import Link from "next/link";
import { notFound } from "next/navigation";
import { createContent } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Input, Note, Section, Tag } from "@/components/admin/parts";
import { listContent } from "@/lib/admin/content";
import { CONTENT_TYPES } from "@/lib/admin/content-fields";
import { adminPage } from "@/lib/admin/page";
import type { CarePackage } from "@/lib/types";

export default async function ContentListPage({ params }: PageProps<"/admin/content/[type]">) {
  const { lang, t } = await adminPage("draft");
  const { type: asked } = await params;
  const type = CONTENT_TYPES.find((c) => c === asked);
  if (!type) notFound();
  const items = await listContent(type);
  return (
    <>
      <h1>{t[type]}</h1>
      {type === "posts" && <div className="mt-4"><Note>{t.blogSoon}</Note></div>}
      {!items.length && <p className="mt-6 text-muted">{t.none}</p>}
      <ul className="mt-6 divide-y divide-line border-y border-line empty:hidden">
        {items.map((item) => (
          <li key={item.slug}>
            <Link href={`/admin/content/${type}/${item.slug}`} className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 hover:bg-sage">
              <span className="font-medium">{item.draft?.form.texts.name?.[lang] || item.name[lang] || item.name.mr}</span>
              <span className="flex flex-wrap gap-2">
                {item.legalStatus === "hold" ? <Tag tone="warn">{t.onHold}</Tag> : item.status === "published" ? <Tag tone="good">{t.live}</Tag> : <Tag>{t.notLive}</Tag>}
                {item.draft && <Tag>{item.draft.approvedAt ? t.approved : t.hasDraft}</Tag>}
                {(item as CarePackage).isSample && <Tag>{t.sampleTag}</Tag>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Section title={t.addPage}>
        <ActionForm action={createContent.bind(null, type)} labels={t} submit={t.add} next={`/admin/content/${type}/{value}`} className="max-w-2xl">
          <Input label={t.nameMr} name="mr" lang="mr" required minLength={2} maxLength={120} /><Input label={t.nameEn} name="en" lang="en" required minLength={2} maxLength={120} pattern=".*[A-Za-z].*[A-Za-z0-9].*" />
        </ActionForm>
      </Section>
    </>
  );
}
