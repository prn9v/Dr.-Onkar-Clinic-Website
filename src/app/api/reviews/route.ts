import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getSettings } from "@/lib/content";
import { ipOf } from "@/lib/ip";
import { allowAttempt } from "@/lib/rate-limit";
import { getGoogleReviews, hasReviewsKey } from "@/lib/reviews";
import { DAY, HOUR } from "@/lib/time";

export const dynamic = "force-dynamic";

/** Google charges for each request, so there is a limit for each visitor and one for the whole site. */
export async function GET(request: Request) {
  const answer = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  try {
    const lang = new URL(request.url).searchParams.get("lang");
    const { googlePlaceId } = await getSettings();
    if (!googlePlaceId || !hasReviewsKey()) return answer({ error: "unavailable" }, 404);
    if (!(await allowAttempt("reviews-ip", ipOf(request.headers), 10, HOUR)) || !(await allowAttempt("reviews-site", "all", 300, DAY))) return answer({ error: "rate" }, 429);
    return answer({ reviews: await getGoogleReviews(googlePlaceId, hasLocale(routing.locales, lang) ? lang : "mr") });
  } catch (error) {
    console.error("Reviews could not be loaded:", error instanceof Error ? error.message.slice(0, 40) : "unknown error");
    return answer({ error: "unavailable" }, 502);
  }
}
