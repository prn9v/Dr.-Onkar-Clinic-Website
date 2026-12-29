import type { CarePackage, PatientVideo, Post, Publishable, Settings, Treatment } from "./types";

/** The only rule for what may appear on a public page. The MongoDB filter below must match isPublic. */
export const PUBLIC_FILTER = { status: "published", legalStatus: "publish" } as const;

export const isPublic = (item: Publishable) =>
  item.status === PUBLIC_FILTER.status && item.legalStatus === PUBLIC_FILTER.legalStatus;

/** Therapies carry risk, so these also need the doctor's approval and a filled "who should avoid it". */
export const isTreatmentPublic = (item: Treatment) =>
  isPublic(item) && Boolean(item.whoShouldAvoid?.mr?.trim() && item.reviewedBy && item.reviewedAt);

export const isPackagePublic = (item: CarePackage) => isPublic(item) && !item.isSample && Boolean(item.whoShouldAvoid?.mr?.trim());

/** The site says that the doctor has reviewed every article. */
export const isPostPublic = (item: Post) => isPublic(item) && Boolean(item.body?.mr?.trim() && item.reviewedBy && item.reviewedAt);

/** Unconfirmed drafts can be previewed on a developer's computer. Held items cannot. */
export const isPreviewable = (item: Publishable) => process.env.NODE_ENV === "development" && item.legalStatus === "confirm";

export const isVideoCleared = (video: PatientVideo) => video.consentOnFile && video.contentReviewed;

/** An offer needs the switch on and both dates set. */
export function isOfferActive({ enabled, startsAt, endsAt }: Settings["openingOffer"], now = new Date()) {
  return Boolean(enabled && startsAt && endsAt && startsAt <= now && now < endsAt);
}
