"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

/* ─── Slide definitions ─────────────────────────────────────── */
const SLIDES = [
  {
    id: 1,
    label: "Class 9-10",
    sublabel: "Stream Selection Lab",
    emoji: "📚",
    grad: "from-indigo-500 to-cyan-500",
    imgPath: "/images/carousel/slide-1.webp",
    active: true,
  },
  {
    id: 2,
    label: "Class 11-12",
    sublabel: "Career Discovery Lab",
    emoji: "🎯",
    grad: "from-purple-500 to-pink-500",
    imgPath: "/images/carousel/slide-2.webp",
    active: true,
  },
  {
    id: 3,
    label: "Parents & Teachers",
    sublabel: "Advisory Portal",
    emoji: "👨‍👩‍👧",
    grad: "from-amber-400 to-orange-500",
    imgPath: "/images/carousel/slide-3.webp",
    active: false,
  },
  {
    id: 4,
    label: "Job Seekers",
    sublabel: "Career Switch Lab",
    emoji: "💼",
    grad: "from-teal-400 to-emerald-500",
    imgPath: "/images/carousel/slide-4.webp",
    active: false,
  },
  {
    id: 5,
    label: "Working Professionals",
    sublabel: "Growth Accelerator",
    emoji: "🏢",
    grad: "from-slate-500 to-indigo-600",
    imgPath: "/images/carousel/slide-5.webp",
    active: false,
  },
  {
    id: 6,
    label: "Business Owners",
    sublabel: "Leadership Compass",
    emoji: "🚀",
    grad: "from-rose-500 to-fuchsia-600",
    imgPath: "/images/carousel/slide-6.webp",
    active: false,
  },
];

/* ─── Category buttons ──────────────────────────────────────── */
const BUTTONS = [
  { label: "9-10",                  active: true,  href: "/signup?class=9"  },
  { label: "11-12",                 active: true,  href: "/signup?class=11" },
  { label: "Coming Soon",           active: false, href: null               },
  { label: "Job Seeker",            active: false, href: null               },
  { label: "Working Professional",  active: false, href: null               },
  { label: "Business Owner",        active: false, href: null               },
];

/* ─── One slide card ────────────────────────────────────────── */
function SlideCard({ slide }: { slide: typeof SLIDES[0] }) {
  const [imgOk, setImgOk] = useState(false);

  return (
    <div className="relative w-full aspect-[9/16] sm:aspect-[3/4] rounded-2xl overflow-hidden border border-slate-200/70 dark:border-slate-700/60 shadow-xl group select-none">

      {/* Gradient placeholder (always behind) */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.grad} opacity-${imgOk ? "0" : "100"} transition-opacity duration-500`} />

      {/* Placeholder content shown when no image yet */}
      {!imgOk && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center z-10">
          <div className={`w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl shadow-lg ring-2 ring-white/30`}>
            {slide.emoji}
          </div>
          <p className="font-black text-white text-base font-heading drop-shadow">{slide.label}</p>
          <p className="text-xs text-white/80 font-semibold">{slide.sublabel}</p>
          {slide.active ? (
            <span className="px-3.5 py-1 rounded-full text-[11px] font-black bg-white text-indigo-700 shadow-md">
              Active →
            </span>
          ) : (
            <span className="px-3 py-0.5 rounded-full text-[10px] font-bold bg-black/25 text-white/90 border border-white/20">
              🔒 Coming Soon
            </span>
          )}
        </div>
      )}

      {/* Actual image (fades in on load) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={slide.imgPath}
        alt={slide.label}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${imgOk ? "opacity-100" : "opacity-0"}`}
        onLoad={() => setImgOk(true)}
        onError={() => setImgOk(false)}
      />

      {/* Bottom label overlay on image */}
      {imgOk && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4">
          <p className="text-white font-black text-sm font-heading">{slide.label}</p>
          <p className="text-white/70 text-[11px]">{slide.sublabel}</p>
        </div>
      )}

      {/* "Coming Soon" ribbon overlay when not active */}
      {!slide.active && imgOk && (
        <div className="absolute top-3 right-3">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-black/60 text-white backdrop-blur-sm border border-white/20">
            🔒 Coming Soon
          </span>
        </div>
      )}
    </div>
  );
}

/* ─── Main section ──────────────────────────────────────────── */
export function CategoryCarouselSection() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused]   = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Desktop shows 3 slides → max start index = 6 - 3 = 3
  // We'll loop back to 0 after index 3
  const VISIBLE = 3;
  const maxIdx  = SLIDES.length - VISIBLE; // = 3

  const advance = useCallback(() => {
    setCurrent(c => (c >= maxIdx ? 0 : c + 1));
  }, [maxIdx]);

  useEffect(() => {
    if (!paused) {
      timerRef.current = setInterval(advance, 3000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [advance, paused]);

  const goTo  = (i: number) => setCurrent(Math.max(0, Math.min(i, maxIdx)));
  const goPrev = () => setCurrent(c => (c <= 0 ? maxIdx : c - 1));
  const goNext = () => advance();

  return (
    <section
      className="w-full max-w-6xl mx-auto px-4 pt-4 pb-10 space-y-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ── Carousel ─────────────────────────────────────────── */}
      <div className="relative">
        {/* Track wrapper */}
        <div className="overflow-hidden rounded-3xl">
          <div
            className="flex transition-transform duration-700 ease-in-out will-change-transform"
            style={{
              transform: `translateX(calc(-${current} * (100% / ${VISIBLE})))`,
            }}
          >
            {SLIDES.map(slide => (
              <div
                key={slide.id}
                className="shrink-0 px-1.5"
                /* Desktop: 1/3 width; tablet: 1/2; mobile: full */
                style={{ width: `calc(100% / ${VISIBLE})` }}
              >
                <SlideCard slide={slide} />
              </div>
            ))}
          </div>
        </div>

        {/* Left / Right nav arrows */}
        <button
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20
                     w-9 h-9 rounded-full bg-white dark:bg-slate-800 shadow-lg
                     flex items-center justify-center text-slate-700 dark:text-slate-200
                     border border-slate-200 dark:border-slate-700 text-xl font-black
                     hover:scale-110 hover:border-indigo-400 transition-all"
        >
          ‹
        </button>
        <button
          onClick={goNext}
          aria-label="Next slide"
          className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20
                     w-9 h-9 rounded-full bg-white dark:bg-slate-800 shadow-lg
                     flex items-center justify-center text-slate-700 dark:text-slate-200
                     border border-slate-200 dark:border-slate-700 text-xl font-black
                     hover:scale-110 hover:border-indigo-400 transition-all"
        >
          ›
        </button>
      </div>

      {/* ── Dot indicators ───────────────────────────────────── */}
      <div className="flex items-center justify-center gap-2 pt-1">
        {Array.from({ length: maxIdx + 1 }).map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to slide group ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              i === current
                ? "w-7 h-2 bg-indigo-600"
                : "w-2 h-2 bg-slate-300 dark:bg-slate-600 hover:bg-indigo-400"
            }`}
          />
        ))}
      </div>

      {/* ── Category Buttons ─────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {BUTTONS.map(btn =>
          btn.active ? (
            /* ACTIVE — 9-10 and 11-12 */
            <Link
              key={btn.label}
              href={btn.href!}
              className="
                min-w-[90px] px-7 py-2.5 rounded-full text-sm font-extrabold
                bg-white dark:bg-slate-900
                text-slate-900 dark:text-white
                border-2 border-slate-800 dark:border-slate-300
                shadow-md
                hover:bg-indigo-600 hover:text-white hover:border-indigo-600
                dark:hover:bg-indigo-500 dark:hover:border-indigo-500
                hover:shadow-lg hover:shadow-indigo-500/25
                active:scale-95 transition-all duration-200 cursor-pointer text-center
              "
            >
              {btn.label}
            </Link>
          ) : (
            /* COMING SOON — disabled */
            <button
              key={btn.label}
              disabled
              className="
                min-w-[100px] px-5 py-2.5 rounded-full text-[12px] font-semibold
                bg-rose-500/90 dark:bg-rose-700/80
                text-white
                border border-rose-400/50
                opacity-80 cursor-not-allowed
                shadow-sm
              "
            >
              {btn.label}
              <span className="block text-[9px] font-normal opacity-80 leading-none mt-0.5">
                Coming Soon
              </span>
            </button>
          )
        )}
      </div>
    </section>
  );
}
