"use client";

import { useEffect, useState } from "react";
import type { Review } from "@/lib/types";

export function OfferReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/reviews?limit=8", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data: { reviews?: Review[] }) => {
        if (active) setReviews((data.reviews || []).filter((review) => review.consentToPublish).slice(0, 8));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (!reviews.length) {
    return <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">Published user feedback will appear here when available.</p>;
  }

  return (
    <>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {reviews.map((review) => (
          <article key={review.id} className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between gap-2">
              <span className="text-amber-500" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(Math.max(0, 5 - review.rating))}</span>
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{review.product === "pdf_guide" ? "Guidebook" : "Assessment"}</span>
            </div>
            <p className="mt-3 line-clamp-5 text-sm leading-6 text-slate-700 dark:text-slate-200">“{review.comment}”</p>
            <p className="mt-4 text-xs font-extrabold text-slate-900 dark:text-white">{review.name}</p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{[review.role, review.city].filter(Boolean).join(" · ")}</p>
          </article>
        ))}
      </div>
      <p className="mt-4 text-center text-[11px] text-slate-500 dark:text-slate-400">User-submitted feedback published with consent. Experiences differ; reviews do not guarantee assessment or career outcomes.</p>
    </>
  );
}
