import "server-only";
import { randomUUID } from "node:crypto";
import type { Model } from "mongoose";
import { z } from "zod";
import { PATHS } from "@/lib/content-paths";
import { ConcernModel, PackageModel, PostModel, TreatmentModel } from "@/models/content";
import { audit } from "./audit";
import { findClaims } from "./claims";
import { FIELDS, formTexts, missingFields, toFields, toForm, type ContentForm, type ContentRecord, type ContentType, type WithDraft } from "./content-fields";
import { AdminError, assertCan } from "./errors";
import type { Actor } from "./roles";

const MODELS = { treatments: TreatmentModel, concerns: ConcernModel, packages: PackageModel, posts: PostModel } as unknown as Record<ContentType, Model<WithDraft>>;

export const listContent = (type: ContentType) => MODELS[type].find().sort({ order: 1, days: 1, slug: 1 }).lean<WithDraft[]>();
export const findContent = (type: ContentType, slug: string) => MODELS[type].findOne({ slug }).lean<WithDraft>();

/** What the editor and the preview show: the unpublished draft, or the live text when there is none. */
export const currentForm = (type: ContentType, record: WithDraft) => record.draft?.form ?? toForm(type, record);
export const asRecord = (type: ContentType, record: WithDraft) => ({ ...record, ...toFields(type, currentForm(type, record)) }) as ContentRecord;

const text = z.string().max(8000).optional();
const number = z.coerce.number().int().min(0).max(999);

function parseForm(type: ContentType, data: FormData): ContentForm {
  const texts = Object.fromEntries(FIELDS[type].map(({ key }) => [key, Object.fromEntries((["mr", "hi", "en"] as const).map((l) => [l, text.parse(data.get(`${key}.${l}`) ?? undefined)?.replace(/\r/g, "")]))]));
  if (type === "packages") return { texts, days: number.min(1).parse(data.get("days")), isSample: data.get("isSample") === "on" };
  return type === "posts" ? { texts } : { texts, order: number.parse(data.get("order") || 0) };
}

const get = async (type: ContentType, slug: string) => {
  const record = await findContent(type, slug);
  if (!record) throw new AdminError("notFound");
  return record;
};
const target = (type: ContentType, slug: string) => `${type}/${slug}`;

/** Saves beside the live text, which stays as it is. Any earlier approval is for the old wording, so it is dropped. */
export async function saveDraft(actor: Actor, type: ContentType, slug: string, version: string, data: FormData) {
  assertCan(actor, "draft");
  const form = parseForm(type, data);
  if (!form.texts.name?.mr?.trim()) throw new AdminError("incomplete", ["name"]);
  const before = await get(type, slug);
  const draft = { version: randomUUID(), form, savedBy: actor.name, savedAt: new Date() };
  const saved = await MODELS[type].findOneAndUpdate({ slug, ...(version ? { "draft.version": version } : { draft: { $exists: false } }) }, { $set: { draft } });
  if (!saved) throw new AdminError("changed"); // someone else saved first
  const old = currentForm(type, before);
  const changed = Object.keys(form.texts).filter((key) => (["mr", "hi", "en"] as const).some((l) => (old.texts[key]?.[l] ?? "") !== (form.texts[key]?.[l] ?? "")));
  await audit(actor, "draft", target(type, slug), changed.join(", "));
}

export async function createContent(actor: Actor, type: ContentType, data: FormData) {
  assertCan(actor, "draft");
  const { mr, en } = z.object({ mr: z.string().trim().min(2).max(120), en: z.string().trim().min(2).max(120) }).parse(Object.fromEntries(data));
  const slug = en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  if (slug.length < 2) throw new AdminError("invalid");
  if (await findContent(type, slug)) throw new AdminError("exists");
  await MODELS[type].create({
    slug, name: { mr, en }, status: "draft",
    // A new concern may be one that the law restricts, so it starts on hold.
    legalStatus: type === "concerns" ? "hold" : "confirm",
    ...(type === "packages" && { days: 1 }),
  });
  await audit(actor, "create", target(type, slug));
  return slug;
}

/** Records the doctor's and the lawyer's written approval of a held condition. The page still needs approval and publishing. */
export async function clearHold(actor: Actor, type: ContentType, slug: string, data: FormData) {
  assertCan(actor, "approve");
  const { lawyer, date, confirm } = z.object({ lawyer: z.string().trim().min(3).max(120), date: z.iso.date(), confirm: z.literal("on") }).parse(Object.fromEntries(data));
  void confirm;
  if (new Date(date) > new Date()) throw new AdminError("invalid");
  const cleared = await MODELS[type].findOneAndUpdate({ slug, legalStatus: "hold" }, { $set: { legalStatus: "confirm" } });
  if (!cleared) throw new AdminError("changed");
  await audit(actor, "clearHold", target(type, slug), `${lawyer}, ${date}`);
}

/** The doctor approves one exact version. Wording that the claim checker found also needs a reason. */
export async function approveDraft(actor: Actor, type: ContentType, slug: string, version: string, reason: unknown) {
  assertCan(actor, "approve");
  const record = await get(type, slug);
  if (record.legalStatus === "hold") throw new AdminError("hold");
  if ((record.draft?.version ?? "") !== version) throw new AdminError("changed");
  const form = currentForm(type, record);
  const missing = missingFields(type, form);
  if (missing.length) throw new AdminError("incomplete", missing);
  const claims = findClaims(formTexts(form));
  const why = typeof reason === "string" ? reason.trim().slice(0, 500) : "";
  if (claims.length && why.length < 10) throw new AdminError("flagged", claims);
  const approval = { approvedBy: actor.name, approvedAt: new Date(), ...(claims.length && { reason: why }) };
  const base = record.draft ?? { version: randomUUID(), form, savedBy: actor.name, savedAt: new Date() };
  const saved = await MODELS[type].findOneAndUpdate(
    { slug, legalStatus: { $ne: "hold" }, ...(record.draft ? { "draft.version": version } : { draft: { $exists: false } }) },
    { $set: { draft: { ...base, ...approval } } },
  );
  if (!saved) throw new AdminError("changed");
  await audit(actor, "approve", target(type, slug), claims.length ? `${claims.join(", ")}: ${why}` : undefined);
}

export async function publishDraft(actor: Actor, type: ContentType, slug: string, version: string) {
  assertCan(actor, "publish");
  const record = await get(type, slug);
  const { draft } = record;
  if (record.legalStatus === "hold") throw new AdminError("hold");
  if (draft?.version !== version) throw new AdminError("changed");
  if (!draft.approvedAt) throw new AdminError("notApproved");
  if (type === "packages" && draft.form.isSample) throw new AdminError("sample");
  const fields = toFields(type, draft.form);
  const filled = Object.entries(fields).filter(([, value]) => value !== undefined);
  const empty = Object.keys(fields).filter((key) => fields[key] === undefined);
  const done = await MODELS[type].findOneAndUpdate(
    { slug, legalStatus: { $ne: "hold" }, "draft.version": version, "draft.approvedAt": { $exists: true } },
    {
      $set: { ...Object.fromEntries(filled), status: "published", legalStatus: "publish", reviewedBy: draft.approvedBy, reviewedAt: draft.approvedAt },
      $unset: { draft: 1, ...Object.fromEntries(empty.map((key) => [key, 1])) },
    },
    { runValidators: true },
  );
  if (!done) throw new AdminError("changed");
  await audit(actor, "publish", target(type, slug));
}

export async function unpublish(actor: Actor, type: ContentType, slug: string) {
  assertCan(actor, "publish");
  if (!(await MODELS[type].findOneAndUpdate({ slug, status: "published" }, { $set: { status: "draft" } }))) throw new AdminError("changed");
  await audit(actor, "unpublish", target(type, slug));
}

export const publicPath = (type: ContentType, slug: string) => `${PATHS[type]}/${slug}`;
