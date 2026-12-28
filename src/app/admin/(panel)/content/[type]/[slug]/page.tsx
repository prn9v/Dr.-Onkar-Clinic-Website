import Link from "next/link";
import { notFound } from "next/navigation";
import { approveDraft, clearHold, publishDraft, saveDraft, unpublish } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/action-button";
import { ActionForm } from "@/components/admin/action-form";
import { LangTabs } from "@/components/admin/lang-tabs";
import { Check, Input, Note, Section, Tag } from "@/components/admin/parts";
import { controlStyle } from "@/components/ui/field";
import { findClaims } from "@/lib/admin/claims";
import { currentForm, findContent } from "@/lib/admin/content";
import { CONTENT_TYPES, FIELDS, formTexts, REQUIRED } from "@/lib/admin/content-fields";
import { adminPage } from "@/lib/admin/page";
import { can } from "@/lib/admin/roles";
import { formatDate, indiaDate } from "@/lib/time";
import { cn } from "@/lib/utils";

export default async function ContentEditPage({ params }: PageProps<"/admin/content/[type]/[slug]">) {
  const { actor, lang, t } = await adminPage("draft");
  const { type: asked, slug } = await params;
  const type = CONTENT_TYPES.find((c) => c === asked);
  const item = type && (await findContent(type, slug));
  if (!type || !item) notFound();
  const form = currentForm(type, item);
  const { draft } = item;
  const version = draft?.version ?? "";
  const claims = findClaims(formTexts(form));
  const held = item.legalStatus === "hold";
  const live = item.status === "published";
  const date = (value: Date) => formatDate(indiaDate(new Date(value)), lang);

  return (
    <>
      <Link href={`/admin/content/${type}`} className="inline-flex min-h-12 items-center text-tulsi underline underline-offset-4">← {t[type]}</Link>
      <h1>{form.texts.name?.[lang] || item.name.mr}</h1>
      <p className="mt-3 flex flex-wrap gap-2">{held ? <Tag tone="warn">{t.onHold}</Tag> : live ? <Tag tone="good">{t.live}</Tag> : <Tag>{t.notLive}</Tag>}{draft && <Tag>{draft.approvedAt ? t.approved : t.hasDraft}</Tag>}</p>

      {held && (
        <div className="mt-6 max-w-2xl rounded-card border-2 border-brick p-5">
          <p>{t.holdText}</p>
          {can(actor, "approve") && (
            <ActionForm action={clearHold.bind(null, type, slug)} labels={t} submit={t.clearHold} variant="outline" className="mt-4">
              <Input label={t.lawyer} name="lawyer" required minLength={3} maxLength={120} /><Input label={t.approvalDate} name="date" type="date" max={indiaDate(new Date())} required /><Check label={t.holdConfirm} name="confirm" required />
            </ActionForm>
          )}
        </div>
      )}

      <div className="mt-6 max-w-3xl space-y-1 text-base text-muted"><p className="font-medium text-ink">{t.steps}</p><p>{t.step1}</p><p>{t.step2}</p><p>{t.step3}</p><p>{t.untranslated}</p></div>

      {/* A new key after each save, so the form shows what is stored. */}
      <ActionForm key={version} action={saveDraft.bind(null, type, slug, version)} labels={t} submit={t.saveDraft} names={t.fields} className="mt-8 max-w-3xl">
        <LangTabs label={t.steps} tabs={([["mr", t.marathi], ["hi", t.hindi], ["en", t.english]] as const).map(([l, label]) => ({
          lang: l, label,
          content: FIELDS[type].map(({ key, kind }) => {
            const name = `${key}.${l}`;
            const help = kind === "list" ? t.listHelp : kind === "faqs" ? t.faqHelp : undefined;
            const shared = { id: name, name, lang: l, defaultValue: form.texts[key]?.[l] ?? "" };
            return (
              <div key={name}>
                <label htmlFor={name} className="font-medium">{t.fields[key]}{l === "mr" && REQUIRED[type].includes(key) && " *"}{help && <span className="font-normal text-muted"> ({help})</span>}</label>
                {kind === "line" ? <input {...shared} maxLength={200} className={controlStyle} /> : <textarea {...shared} maxLength={8000} className={cn(controlStyle, "field-sizing-content min-h-24 py-2.5")} />}
              </div>
            );
          }),
        }))} />
        {type === "packages" && <div className="grid gap-5 sm:grid-cols-2"><Input label={t.days} name="days" type="number" min={1} max={99} required defaultValue={form.days ?? 1} /><Check label={t.sample} name="isSample" defaultChecked={form.isSample} /></div>}
        {(type === "treatments" || type === "concerns") && <Input label={t.order} name="order" type="number" min={0} max={999} defaultValue={form.order ?? 0} className="max-w-48" />}
      </ActionForm>

      <Section title={t.preview}>
        <div className="max-w-3xl space-y-5">
          {draft && <p className="text-base text-muted">{t.savedBy} {draft.savedBy}, {date(draft.savedAt)}</p>}
          {claims.length > 0 ? <Note urgent><p>{t.claims}</p><ul className="mt-2 list-disc pl-6 font-medium">{claims.map((c) => <li key={c}>{c}</li>)}</ul></Note> : <Note><p>{t.noClaims}</p></Note>}
          <p className="flex flex-wrap gap-x-6">{(["mr", "hi", "en"] as const).map((l, i) => <a key={l} href={`/admin/preview/${type}/${slug}?lang=${l}`} target="_blank" className="inline-flex min-h-12 items-center font-medium text-tulsi underline underline-offset-4">{t.preview}: {[t.marathi, t.hindi, t.english][i]}</a>)}</p>
          {draft?.approvedAt && <p>{t.approvedBy} {draft.approvedBy}, {date(draft.approvedAt)}{draft.reason && <span className="block text-base text-muted">{t.reason}: {draft.reason}</span>}</p>}
          {item.reviewedAt && <p className="text-base text-muted">{t.reviewedBy} {item.reviewedBy}, {date(item.reviewedAt)}</p>}
          <div className="flex flex-wrap items-start gap-4">
            {!held && !draft?.approvedAt && can(actor, "approve") && <ActionForm key={version} action={approveDraft.bind(null, type, slug, version)} labels={t} submit={t.approve} names={t.fields} />}
            {!held && draft?.approvedAt && can(actor, "publish") && <ActionButton action={publishDraft.bind(null, type, slug, version)} label={t.publish} ask={t.sure} variant="primary" labels={t} />}
            {live && can(actor, "publish") && <ActionButton action={unpublish.bind(null, type, slug)} label={t.unpublish} ask={t.sure} danger labels={t} />}
          </div>
        </div>
      </Section>
    </>
  );
}
