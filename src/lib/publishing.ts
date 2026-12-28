import type { PatientVideo, Publishable, Settings } from "./types";

/** The only rule for what may appear on a public page. The MongoDB filter below must match isPublic. */
export const PUBLIC_FILTER = { status: "published", legalStatus: "publish" } as const;

export const isPublic = (item: Publishable) =>
  item.status === PUBLIC_FILTER.status && item.legalStatus === PUBLIC_FILTER.legalStatus;

export const isVideoCleared = (video: PatientVideo) => video.consentOnFile && video.contentReviewed;

/** An offer needs the switch on and both dates set. */
export function isOfferActive({ enabled, startsAt, endsAt }: Settings["openingOffer"], now = new Date()) {
  return Boolean(enabled && startsAt && endsAt && startsAt <= now && now < endsAt);
}
