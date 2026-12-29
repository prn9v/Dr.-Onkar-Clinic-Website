"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import type { ReviewView } from "@/lib/reviews";
import type messages from "@/messages/mr.json";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

/** Google's rules: the author's name, picture and link, the words "Google Maps", the order explained, and a link to each original. */
export function ReviewList({ locale, labels }: { locale: string; labels: (typeof messages)["reviews"] }) {
  const [reviews, setReviews] = useState<ReviewView[] | "idle" | "loading" | "error">("idle");

  async function load() {
    setReviews("loading");
    try {
      const response = await fetch(`/api/reviews?lang=${locale}`);
      if (!response.ok) throw new Error();
      setReviews(((await response.json()) as { reviews: ReviewView[] }).reviews);
    } catch {
      setReviews("error");
    }
  }

  const link = "inline-flex min-h-12 items-center text-tulsi underline underline-offset-4";
  return (
    <div className="mt-6">
      {(reviews === "idle" || reviews === "loading") && <><Button disabled={reviews === "loading"} onClick={() => void load()}>{reviews === "loading" ? labels.loading : labels.show}</Button><p className="mt-3 text-small text-muted">{labels.note}</p></>}
      <div role="status">{(reviews === "error" || (Array.isArray(reviews) && !reviews.length)) && <p className="border-l-4 border-haldi bg-sage px-5 py-4">{reviews === "error" ? labels.error : labels.none}</p>}</div>
      {Array.isArray(reviews) && reviews.length > 0 && (
        <div className="rounded-card border border-line bg-white p-5 lg:p-7">
          <p translate="no" lang="en" className="font-sans text-base whitespace-nowrap text-[#5e5e5e]">Google Maps</p>
          <p className="mt-2 text-small text-muted">{labels.order} {labels.checked}</p>
          <ul className="mt-5 divide-y divide-line">
            {reviews.map((review) => (
              <li key={review.url} className="py-5">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Google's terms do not allow keeping a copy, which next/image would */}
                  {review.photo && <img src={review.photo} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" className="size-10 rounded-full" />}
                  {review.authorUrl ? <a href={review.authorUrl} target="_blank" rel="noopener noreferrer" className={cn(link, "font-medium")}>{review.author}</a> : <span className="font-medium">{review.author}</span>}
                </div>
                <p className="mt-1 flex items-center gap-1 text-small text-muted">
                  <span role="img" aria-label={labels.stars.replace("{rating}", String(review.rating))} className="flex">{[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={cn("size-4 text-haldi", n <= review.rating && "fill-current")} />)}</span>
                  <span className="ml-2">{review.when}</span>
                </p>
                <p className="mt-2 whitespace-pre-line">{review.text}</p>
                {review.translated && <p className="mt-1 text-small text-muted">{labels.translated}</p>}
                <a href={review.url} target="_blank" rel="noopener noreferrer" className={cn(link, "text-base")}>{labels.source}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
