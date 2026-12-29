import { ExternalLink } from "lucide-react";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/content";
import { hasReviewsKey } from "@/lib/reviews";
import { ReviewList } from "./review-list";

/** Hidden until the clinic has confirmed its Google listing. Reviews are never written or stored here. */
export async function Reviews() {
  const [t, locale, messages, { googleReviewsUrl, googlePlaceId }] = await Promise.all([getTranslations("reviews"), getLocale(), getMessages(), getSettings()]);
  if (!googleReviewsUrl) return null;
  return (
    <section aria-labelledby="reviews-title" className="section-space border-t border-line">
      <div className="container-page">
        <h2 id="reviews-title">{t("title")}</h2>
        <p className="mt-4 text-muted">{t("lead")}</p>
        <Button asChild variant="outline" className="mt-6"><a href={googleReviewsUrl} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden />{t("link")}</a></Button>
        {googlePlaceId && hasReviewsKey() && <ReviewList locale={locale} labels={messages.reviews} />}
      </div>
    </section>
  );
}
