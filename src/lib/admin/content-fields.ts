import type { Locale } from "@/i18n/routing";
import type { CarePackage, Concern, ConcernDetail, Faq, Localized, Post, Publishable, Treatment } from "@/lib/types";

export const CONTENT_TYPES = ["treatments", "concerns", "packages", "posts"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];
export type ContentRecord = Treatment | Concern | CarePackage | Post;

/** line: one line. long: paragraphs. list: one item a line. faqs: a question, its answer below, then an empty line. */
type Kind = "line" | "long" | "list" | "faqs";
export interface FieldDef { key: string; kind: Kind; inDetail?: boolean }

const f = (key: string, kind: Kind = "long", inDetail = false): FieldDef => ({ key, kind, inDetail });

export const FIELDS: Record<ContentType, FieldDef[]> = {
  treatments: [f("name", "line"), f("about"), f("whoShouldAvoid"), f("suits"), f("duration", "line"), f("steps"), f("afterwards"), f("price", "line")],
  concerns: [
    f("name", "line"), f("covers"), f("intro", "long", true), f("signs", "list", true), f("urgent", "list", true),
    f("options", "long", true), f("routine", "list", true), f("faqs", "faqs", true),
  ],
  packages: [f("name", "line"), f("whoShouldAvoid"), f("suits"), f("schedule"), f("included"), f("preparation"), f("aftercare"), f("price", "line")],
  posts: [f("name", "line"), f("summary"), f("body")],
};

/** Marathi must be filled in here before a page can go live. */
export const REQUIRED: Record<ContentType, string[]> = {
  treatments: ["name", "about", "whoShouldAvoid"], concerns: ["name", "intro", "urgent"], packages: ["name", "whoShouldAvoid"], posts: ["name", "summary", "body"],
};

export interface ContentForm {
  texts: Record<string, Partial<Record<Locale, string>>>;
  order?: number;
  days?: number;
  isSample?: boolean;
}

const LANGS = ["mr", "hi", "en"] as const;
const toLines = (value = "") => value.split("\n").map((line) => line.trim()).filter(Boolean);
const toFaqs = (value = ""): Faq[] =>
  value.split(/\n\s*\n/).map(toLines).filter((block) => block.length > 1).map(([q = "", ...a]) => ({ q, a: a.join(" ") }));

function toText(kind: Kind, value: unknown): string {
  if (!value) return "";
  if (kind === "faqs") return (value as Faq[]).map(({ q, a }) => `${q}\n${a}`).join("\n\n");
  return kind === "list" ? (value as string[]).join("\n") : String(value);
}
const fromText = (kind: Kind, value: string) => (kind === "list" ? toLines(value) : kind === "faqs" ? toFaqs(value) : value.trim());

export function toForm(type: ContentType, record: ContentRecord): ContentForm {
  const source = record as unknown as Record<string, Partial<Localized>> & { detail?: Partial<Record<Locale, Record<string, unknown>>> };
  const texts = Object.fromEntries(FIELDS[type].map(({ key, kind, inDetail }) => [
    key, Object.fromEntries(LANGS.map((l) => [l, toText(kind, inDetail ? source.detail?.[l]?.[key] : source[key]?.[l])])),
  ]));
  const { order, days, isSample } = record as Partial<CarePackage & Treatment>;
  return { texts, order, days, isSample };
}

/** The public fields that a form stands for. An empty field is undefined, so that the page leaves it out. */
export function toFields(type: ContentType, { texts, order, days, isSample }: ContentForm): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  for (const { key, inDetail } of FIELDS[type]) {
    if (inDetail) continue;
    const filled = Object.fromEntries(LANGS.map((l) => [l, texts[key]?.[l]?.trim()]).filter(([, value]) => value));
    fields[key] = filled.mr ? filled : undefined;
  }
  if (type === "concerns") {
    const detail = Object.fromEntries(LANGS.flatMap((l) => {
      const parts = Object.fromEntries(FIELDS.concerns.filter((d) => d.inDetail).map(({ key, kind }) => [key, fromText(kind, texts[key]?.[l] ?? "")])) as unknown as ConcernDetail;
      // A half translated page would lose its safety advice, so a language needs both of these.
      return parts.intro && parts.urgent.length ? [[l, parts]] : [];
    }));
    fields.detail = detail.mr ? detail : undefined;
  }
  if (type === "packages") Object.assign(fields, { days, isSample: Boolean(isSample) });
  else if (type !== "posts") fields.order = order ?? 0;
  return fields;
}

export const formTexts = (form: ContentForm) => Object.values(form.texts).flatMap((value) => Object.values(value));
export const missingFields = (type: ContentType, form: ContentForm) => REQUIRED[type].filter((key) => !form.texts[key]?.mr?.trim());

export interface Draft {
  version: string;
  form: ContentForm;
  savedBy: string;
  savedAt: Date;
  approvedBy?: string;
  approvedAt?: Date;
  /** Why the doctor accepted wording that the claim checker warned about. */
  reason?: string;
}

export type WithDraft<T extends Publishable = ContentRecord> = T & { draft?: Draft };
