"use client";

import { useEffect, useState } from "react";

const banners = [
  {
    src: "/images/carousel/job-seekers.webp",
    alt: "Jobseekers exploring career opportunities",
  },
  {
    src: "/images/carousel/Modern-Career-Banner-with-Student-Professionals-compressed.webp",
    alt: "Career banner with student professionals",
  },
  {
    src: "/images/carousel/Modern-Two-Man-Business-Team-Banner-compressed.webp",
    alt: "Business team banner",
  },
  {
    src: "/images/carousel/working-professionals.webp",
    alt: "Working professionals planning their next career step",
  },
];

export function ReferralImageCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % banners.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const go = (index: number) => setCurrent((index + banners.length) % banners.length);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-12" aria-label="Brainorax highlights">
      <div
        className="relative isolate aspect-[3/1] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-[0_16px_40px_rgba(27,35,76,.14)] sm:rounded-3xl"
        aria-roledescription="carousel"
        aria-live="polite"
      >
        {banners.map((banner, index) => (
          <div
            key={banner.src}
            className={`absolute inset-0 transition-opacity duration-700 ${current === index ? "z-[1] opacity-100" : "z-0 opacity-0"}`}
            aria-hidden={current !== index}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.src}
              alt={banner.alt}
              className="h-full w-full object-contain"
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </div>
        ))}

        <button
          type="button"
          aria-label="Previous banner"
          onClick={() => go(current - 1)}
          className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/90 text-lg font-bold text-slate-900 shadow-md transition hover:scale-105 sm:left-4 sm:h-10 sm:w-10"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next banner"
          onClick={() => go(current + 1)}
          className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/90 text-lg font-bold text-slate-900 shadow-md transition hover:scale-105 sm:right-4 sm:h-10 sm:w-10"
        >
          ›
        </button>

        <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-2 sm:bottom-3" aria-label="Choose a banner">
          {banners.map((banner, index) => (
            <button
              key={banner.src}
              type="button"
              aria-label={`Show banner ${index + 1}`}
              aria-current={current === index ? "true" : undefined}
              onClick={() => go(index)}
              className={`h-1.5 rounded-full transition-all ${current === index ? "w-7 bg-indigo-700" : "w-2 bg-slate-500/60 hover:bg-indigo-500"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
