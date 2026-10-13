"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";

export function HeroCarousel() {
  const { t, lang } = useLanguage();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // All text is real HTML — translatable via useLanguage
  const slides = [
    {
      src: "/images/hero-9-10-before.webp",
      alt: t("carousel_9_10_before_alt") || "Class 9-10 student confused about stream",
      badge: t("carousel_lab_9_10") || "Class 9-10 · Stream Lab",
      badgeGrad: "from-rose-500 to-orange-500",
      tag: t("carousel_before_tag") || "😰 Pehle...",
      tagBg: "bg-rose-500/90",
      headline: t("carousel_9_10_before_h") || "Stream choose karna mushkil lag raha hai?",
      sub: t("carousel_9_10_before_sub") || "Science, Commerce ya Arts — sahi raah nahi dikh rahi?",
      cta: t("carousel_9_10_cta") || "Class 9-10 Free Test Shuru Karein →",
      ctaHref: "/assessment",
      overlay: "from-slate-950/85 via-slate-900/50 to-transparent",
    },
    {
      src: "/images/hero-9-10-after.webp",
      alt: t("carousel_9_10_after_alt") || "Class 9-10 student happy with stream result",
      badge: t("carousel_lab_9_10") || "Class 9-10 · Stream Lab",
      badgeGrad: "from-emerald-500 to-teal-500",
      tag: t("carousel_after_tag") || "😊 Brainorax ke baad!",
      tagBg: "bg-emerald-500/90",
      headline: t("carousel_9_10_after_h") || "Stream mil gaya — Science PCM perfect fit hai!",
      sub: t("carousel_9_10_after_sub") || "100 questions ne sahi raah dikha di.",
      cta: t("carousel_9_10_cta") || "Class 9-10 Free Test Shuru Karein →",
      ctaHref: "/assessment",
      overlay: "from-slate-950/80 via-slate-900/40 to-transparent",
    },
    {
      src: "/images/hero-11-12-before.webp",
      alt: t("carousel_11_12_before_alt") || "Class 11-12 student stressed about career",
      badge: t("carousel_lab_11_12") || "Class 11-12 · Career Lab",
      badgeGrad: "from-violet-500 to-purple-500",
      tag: t("carousel_before_tag") || "😰 Pehle...",
      tagBg: "bg-violet-500/90",
      headline: t("carousel_11_12_before_h") || "Career confusion mein phanse ho?",
      sub: t("carousel_11_12_before_sub") || "Engineering, Medical, CA, Design — kya choose karein?",
      cta: t("carousel_11_12_cta") || "Class 11-12 Career Test Shuru Karein →",
      ctaHref: "/assessment",
      overlay: "from-slate-950/85 via-slate-900/50 to-transparent",
    },
    {
      src: "/images/hero-11-12-after.webp",
      alt: t("carousel_11_12_after_alt") || "Class 11-12 student confident with career roadmap",
      badge: t("carousel_lab_11_12") || "Class 11-12 · Career Lab",
      badgeGrad: "from-cyan-500 to-indigo-500",
      tag: t("carousel_after_tag") || "😊 Brainorax ke baad!",
      tagBg: "bg-cyan-500/90",
      headline: t("carousel_11_12_after_h") || "Career clear! Data Science mera perfect path hai.",
      sub: t("carousel_11_12_after_sub") || "100 questions ne poora career roadmap clear kar diya.",
      cta: t("carousel_11_12_cta") || "Class 11-12 Career Test Shuru Karein →",
      ctaHref: "/assessment",
      overlay: "from-slate-950/75 via-slate-900/35 to-transparent",
    },
  ];

  const goTo = (idx: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 380);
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

  // Touch/swipe support
  const touchStartX = useRef<number>(0);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
    setPaused(false);
  };

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ height: "100svh", minHeight: "480px", maxHeight: "900px" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── Full-screen image ── */}
      <Image
        key={current}
        src={slide.src}
        alt={slide.alt}
        fill
        priority
        className="object-cover object-center"
        style={{
          opacity: animating ? 0 : 1,
          transform: animating ? "scale(1.04)" : "scale(1)",
          transition: "opacity 0.38s ease, transform 0.38s ease",
        }}
        sizes="100vw"
      />

      {/* Gradient overlay (left side dark → transparent right) */}
      <div
        className={`absolute inset-0 bg-gradient-to-r ${slide.overlay}`}
        style={{ pointerEvents: "none" }}
      />
      {/* Extra bottom gradient for text readability */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"
        style={{ pointerEvents: "none" }}
      />

      {/* ── Slide content (real translatable HTML text) ── */}
      <div
        className="absolute inset-0 flex flex-col justify-end pb-16 sm:pb-20 md:justify-center md:pb-0 px-5 sm:px-10 md:px-16 lg:px-20 max-w-3xl"
        style={{
          opacity: animating ? 0 : 1,
          transform: animating ? "translateY(10px)" : "translateY(0)",
          transition: "opacity 0.38s ease 0.06s, transform 0.38s ease 0.06s",
        }}
      >
        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white bg-gradient-to-r ${slide.badgeGrad} shadow-md`}
          >
            🎯 {slide.badge}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-[11px] sm:text-xs font-bold text-white ${slide.tagBg} shadow-sm`}>
            {slide.tag}
          </span>
        </div>

        {/* Headline */}
        <h2
          className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight font-heading"
          style={{ textShadow: "0 2px 16px rgba(0,0,0,0.6)" }}
        >
          {slide.headline}
        </h2>

        {/* Subtitle */}
        <p
          className="mt-2 text-sm sm:text-base text-slate-200 max-w-lg leading-relaxed font-medium"
          style={{ textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}
        >
          {slide.sub}
        </p>

        {/* CTA */}
        <div className="mt-4 sm:mt-5">
          <Link
            href={slide.ctaHref}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 sm:px-7 sm:py-3 text-sm sm:text-base font-extrabold text-white shadow-xl transition-transform active:scale-95 hover:scale-105"
            style={{
              background: "linear-gradient(135deg,#4f46e5 0%,#06b6d4 100%)",
              boxShadow: "0 8px 28px -4px rgba(79,70,229,0.55)",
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
        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-95 z-10"
        style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)" }}
      >
        <span className="text-white text-xl font-bold leading-none">‹</span>
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-95 z-10"
        style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)" }}
      >
        <span className="text-white text-xl font-bold leading-none">›</span>
      </button>

      {/* ── Dot Indicators (bottom center) ── */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
            className="cursor-pointer transition-all duration-300"
            style={{
              height: "6px",
              width: i === current ? "28px" : "6px",
              borderRadius: "9999px",
              background: i === current
                ? "linear-gradient(90deg,#4f46e5,#06b6d4)"
                : "rgba(255,255,255,0.45)",
            }}
          />
        ))}
      </div>
    </section>
  );
}
