import "server-only";
import type { Locale } from "@/i18n/routing";
import { findClaims } from "./admin/claims";

export interface ReviewView {
  author: string;
  authorUrl?: string;
  photo?: string;
  rating: number;
  text: string;
  when: string;
  url: string;
  translated: boolean;
}

interface GoogleText { text?: string; languageCode?: string }
interface GoogleReview {
  rating?: number;
  relativePublishTimeDescription?: string;
  text?: GoogleText;
  originalText?: GoogleText;
  googleMapsUri?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
}

export const hasReviewsKey = () => Boolean(process.env.GOOGLE_PLACES_API_KEY);

const secure = (url?: string) => (url?.startsWith("https://") ? url : undefined);

/**
 * Asks Google each time. Its terms allow storing the Place ID but not the reviews, so nothing here is cached or saved.
 * Reviews in Google's own order. One that names a held condition or promises a cure is left out in every case, and the page says so.
 */
export async function getGoogleReviews(placeId: string, locale: Locale): Promise<ReviewView[]> {
  const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=${locale}`, {
    headers: { "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY ?? "", "X-Goog-FieldMask": "reviews" },
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Places API ${response.status}`);
  const { reviews = [] } = (await response.json()) as { reviews?: GoogleReview[] };
  return reviews.flatMap((review): ReviewView[] => {
    const { text, originalText, authorAttribution: author } = review;
    const url = secure(review.googleMapsUri);
    // Without the author and the link to the original, Google does not allow showing it.
    if (!text?.text?.trim() || !url || !author?.displayName || findClaims([text.text, originalText?.text]).length) return [];
    return [{
      author: author.displayName, authorUrl: secure(author.uri), photo: secure(author.photoUri), rating: Math.round(review.rating ?? 0), text: text.text,
      when: review.relativePublishTimeDescription ?? "", url, translated: Boolean(originalText?.languageCode && originalText.languageCode !== text.languageCode),
    }];
  });
}
