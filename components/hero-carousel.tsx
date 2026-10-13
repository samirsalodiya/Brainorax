"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const slides = [
  {
    src: "/images/hero-9-10-before.webp",
    alt: "Class 9-10 student confused about stream selection",
    badge: "Class 9-10 · Stream Lab",
    badgeColor: "from-rose-500 to-orange-500",
    tag: "😰 Pehle...",
    tagBg: "bg-rose-500/90",
    headline: "Stream choose karna mushkil lag raha hai?",
    sub: "Science, Commerce ya Arts — sahi raah nahi dikh rahi?",
    cta: "Class 9-10 Free Test Shuru Karein →",
    ctaHref: "/assessment",
    overlay: "from-slate-950/80 via-slate-900/40 to-transparent",
  },
  {
    src: "/images/hero-9-10-after.webp",
    alt: "Class 9-10 student happy after finding right stream",
    badge: "Class 9-10 · Stream Lab",
    badgeColor: "from-emerald-500 to-teal-500",
    tag: "😊 Brainorax ke baad!",
    tagBg: "bg-emerald-500/90",
    headline: "Stream mil gaya — Science PCM perfect fit hai!",
    sub: "Brainorax AI ne 10 free questions mein sahi raah dikha di.",
    cta: "Class 9-10 Free Test Shuru Karein →",
    ctaHref: "/assessment",
    overlay: "from-slate-950/70 via-slate-900/30 to-transparent",
  },
  {
    src: "/images/hero-11-12-before.webp",
    alt: "Class 11-12 student stressed about career confusion",
    badge: "Class 11-12 · Career Lab",
    badgeColor: "from-violet-500 to-purple-500",
    tag: "😰 Pehle...",
    tagBg: "bg-violet-500/90",
    headline: "Career confusion mein phanse ho?",
    sub: "Engineering, Medical, CA, Design — kya choose karein?",
    cta: "Class 11-12 Career Test Shuru Karein →",
    ctaHref: "/assessment",
    overlay: "from-slate-950/80 via-slate-900/40 to-transparent",
  },
  {
    src: "/images/hero-11-12-after.webp",
    alt: "Class 11-12 student confident with career roadmap",
    badge: "Class 11-12 · Career Lab",
    badgeColor: "from-cyan-500 to-indigo-500",
    tag: "😊 Brainorax ke baad!",
    tagBg: "bg-cyan-500/90",
    headline: "Career clear! Data Science mera perfect path hai.",
    sub: "15-page AI Career Booklet ne poora roadmap diya — ₹30 mein.",
    cta: "Class 11-12 Career Test Shuru Karein →",
    ctaHref: "/assessment",
    overlay: "from-slate-950/70 via-slate-900/30 to-transparent",
  },
];

export function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = (idx: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 350);
  };

  const next = () => goTo((current + 1) % slides.length);
  const prev = () => goTo((current - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (!paused) {
      timerRef.current = setInterval(next, 3000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, paused]);

  const slide = slides[current];

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ borderRadius: "0 0 32px 32px" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {/* ── Image Layer ── */}
      <div
        className="relative w-full"
        style={{ height: "clamp(280px, 52vw, 560px)" }}
      >
        <Image
          key={current}
          src={slide.src}
          alt={slide.alt}
          fill
          priority
          className="object-cover object-center"
          style={{
            opacity: animating ? 0 : 1,
            transform: animating ? "scale(1.03)" : "scale(1)",
            transition: "opacity 0.35s ease, transform 0.35s ease",
          }}
          sizes="100vw"
        />

        {/* Dark gradient overlay (left-to-right) */}
        <div
          className={`absolute inset-0 bg-gradient-to-r ${slide.overlay}`}
          style={{ pointerEvents: "none" }}
        />

        {/* ── Content overlay ── */}
        <div
          className="absolute inset-0 flex flex-col justify-end px-5 pb-6 sm:px-8 sm:pb-8 md:px-12 md:pb-10 md:justify-center"
          style={{
            opacity: animating ? 0 : 1,
            transform: animating ? "translateY(8px)" : "translateY(0)",
            transition: "opacity 0.35s ease 0.05s, transform 0.35s ease 0.05s",
          }}
        >
          {/* Badge row */}
          <div className="flex items-center gap-2 flex-wrap mb-2 sm:mb-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-white bg-gradient-to-r ${slide.badgeColor} shadow-md`}
            >
              🎯 {slide.badge}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] sm:text-xs font-bold text-white ${slide.tagBg} shadow-sm`}
            >
              {slide.tag}
            </span>
          </div>

          {/* Headline */}
          <h2
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-white leading-tight font-heading max-w-xl"
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}
          >
            {slide.headline}
          </h2>

          {/* Sub */}
          <p className="mt-1.5 text-xs sm:text-sm text-slate-200 max-w-md leading-relaxed font-medium" style={{ textShadow: "0 1px 8px rgba(0,0,0,0.6)" }}>
            {slide.sub}
          </p>

          {/* CTA Button */}
          <div className="mt-3 sm:mt-4">
            <Link
              href={slide.ctaHref}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-extrabold text-white shadow-xl transition-transform active:scale-95 hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
                boxShadow: "0 8px 24px -4px rgba(79,70,229,0.55)",
              }}
            >
              {slide.cta}
            </Link>
          </div>
        </div>

        {/* ── Left / Right Arrow Buttons ── */}
        <button
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-95"
          style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.25)" }}
        >
          <span className="text-white text-base font-bold">‹</span>
        </button>
        <button
          onClick={next}
          aria-label="Next slide"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-95"
          style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.25)" }}
        >
          <span className="text-white text-base font-bold">›</span>
        </button>
      </div>

      {/* ── Dot Indicators ── */}
      <div className="flex items-center justify-center gap-2 py-3">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="cursor-pointer transition-all duration-300"
            style={{
              height: "6px",
              width: i === current ? "24px" : "6px",
              borderRadius: "9999px",
              background: i === current
                ? "linear-gradient(90deg,#4f46e5,#06b6d4)"
                : "rgba(148,163,184,0.4)",
            }}
          />
        ))}
      </div>
    </section>
  );
}
