"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

/* ─── Slide data ─────────────────────────────────────────────── */
const SLIDES = [
  { id: 0, label: "Class 9-10",            sublabel: "Stream Selection Lab", emoji: "📚", grad: "from-indigo-500 to-cyan-500",  imgPath: "/images/carousel/slide-1.webp", active: true  },
  { id: 1, label: "Class 11-12",           sublabel: "Career Discovery Lab", emoji: "🎯", grad: "from-purple-500 to-pink-500",  imgPath: "/images/carousel/slide-2.webp", active: true  },
  { id: 2, label: "Parents & Teachers",    sublabel: "Advisory Portal",      emoji: "👨‍👩‍👧", grad: "from-amber-400 to-orange-500",imgPath: "/images/carousel/slide-3.webp", active: false },
  { id: 3, label: "Job Seekers",           sublabel: "Career Switch Lab",    emoji: "💼", grad: "from-teal-400 to-emerald-500", imgPath: "/images/carousel/slide-4.webp", active: false },
  { id: 4, label: "Working Professionals", sublabel: "Growth Accelerator",   emoji: "🏢", grad: "from-slate-500 to-indigo-600", imgPath: "/images/carousel/slide-5.webp", active: false },
  { id: 5, label: "Business Owners",       sublabel: "Leadership Compass",   emoji: "🚀", grad: "from-rose-500 to-fuchsia-600", imgPath: "/images/carousel/slide-6.webp", active: false },
];

const N = SLIDES.length; // 6

/* ─── Buttons ────────────────────────────────────────────────── */
const BUTTONS = [
  { label: "9-10",                 active: true,  href: "/signup?class=9"  },
  { label: "11-12",                active: true,  href: "/signup?class=11" },
  { label: "Parents",              active: false, href: null               },
  { label: "Job Seeker",           active: false, href: null               },
  { label: "Working Professional", active: false, href: null               },
  { label: "Business Owner",       active: false, href: null               },
];

/* ─── Visual properties by distance from center ──────────────── */
function props(dist: number) {
  if (dist === 0) return { scale: 1.20, opacity: 1,    z: 30 };
  if (dist === 1) return { scale: 0.88, opacity: 0.88, z: 20 };
                  return { scale: 0.70, opacity: 0.55, z: 10 };
}

/* ─── Individual slide card — STABLE KEY keeps image cached ──── */
function SlideCard({ slide, isCenter }: { slide: typeof SLIDES[0]; isCenter: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // If already cached in browser, mark as loaded immediately
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    <div className={`w-full h-full rounded-xl overflow-hidden relative shadow-xl border ${isCenter ? "border-indigo-400/70 ring-2 ring-indigo-400/40" : "border-white/10"}`}>
      {/* Gradient background always present */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.grad}`} />

      {/* Placeholder content */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2 p-2 text-center z-10 transition-opacity duration-500 ${loaded ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
        <div className="w-11 h-11 rounded-xl bg-white/25 flex items-center justify-center text-2xl shadow">
          {slide.emoji}
        </div>
        <p className="font-black text-white text-[11px] font-heading leading-tight">{slide.label}</p>
        {slide.active
          ? <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black bg-white text-indigo-700 shadow">Active →</span>
          : <span className="px-2 py-0.5 rounded-full text-[8px] font-bold bg-black/30 text-white border border-white/20">🔒 Soon</span>
        }
      </div>

      {/* Real image — loading="eager" prevents fetch delay */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={slide.imgPath}
        alt={slide.label}
        loading="eager"
        decoding="async"
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(false)}
      />

      {/* Bottom label overlay */}
      <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 py-2 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}>
        <p className="text-white font-black text-[10px] font-heading leading-tight">{slide.label}</p>
        <p className="text-white/70 text-[9px] leading-tight">{slide.sublabel}</p>
      </div>

      {/* Coming Soon badge */}
      {!slide.active && (
        <div className="absolute top-1.5 right-1.5 z-20">
          <span className="px-1.5 py-0.5 rounded-full text-[8px] font-black bg-black/60 text-white border border-white/20 backdrop-blur-sm">
            🔒
          </span>
        </div>
      )}
    </div>
  );
}

/* ─── Main section ───────────────────────────────────────────── */
export function CategoryCarouselSection() {
  const [center, setCenter] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef            = useRef<ReturnType<typeof setInterval> | null>(null);

  // Responsive: 5 slots on md+, 3 slots on mobile
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Preload all images once on mount
  useEffect(() => {
    SLIDES.forEach(s => {
      const img = new window.Image();
      img.src = s.imgPath;
    });
  }, []);

  const advance = useCallback(() => setCenter(c => (c + 1) % N), []);
  const goBack  = () => setCenter(c => (c - 1 + N) % N);
  const goTo    = (i: number) => setCenter(i);

  useEffect(() => {
    if (!paused) timerRef.current = setInterval(advance, 3000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [advance, paused]);

  // Slot config
  const maxDist = isMobile ? 1 : 2;   // how many sides to show
  const slotW   = isMobile ? 36 : 24; // % width per slot (base, before scale)
  const GAP     = 10;                  // px visual gap between boxes
  // Visual half-widths after scale: center 0.60, near 0.44, far 0.35 (× slotW)
  const leftOf  = (offset: number) => {
    const d = Math.abs(offset);
    const sign = offset < 0 ? -1 : 1;
    if (d === 0) return "50%";
    if (d === 1) return `calc(50% + ${sign} * (${(1.04 * slotW).toFixed(2)}% + ${GAP}px))`;
    if (d === 2) return `calc(50% + ${sign} * (${(1.83 * slotW).toFixed(2)}% + ${GAP * 2}px))`;
    return `calc(50% + ${sign} * ${(2.6 * slotW).toFixed(2)}%)`;
  };

  // Compute each slide's wrapped offset from center
  const slideOffsets = SLIDES.map((_, idx) => {
    let off = idx - center;
    if (off >  Math.floor(N / 2)) off -= N;
    if (off <= -Math.ceil(N / 2)) off += N;
    return off;
  });

  return (
    <section
      className="w-full max-w-6xl mx-auto px-4 pt-1 pb-5 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ── Carousel container — 30% smaller than before ────── */}
      <div className="relative h-[210px] sm:h-[336px] md:h-[380px] overflow-hidden">

        {/* Each slide mapped with STABLE key (= slide index) → image stays cached */}
        {SLIDES.map((slide, idx) => {
          const off  = slideOffsets[idx];
          const dist = Math.abs(off);
          const show = dist <= maxDist;
          const { scale, opacity, z } = props(dist);
          const left = leftOf(off);

          return (
            <div
              key={idx}                    /* stable key — card never unmounts */
              className="absolute top-[9%] bottom-[9%] transition-all duration-700 ease-in-out"
              style={{
                left:         left,
                width:        `${slotW}%`,
                transform:    `translateX(-50%) scale(${scale})`,
                opacity:      show ? opacity : 0,
                zIndex:       show ? z : 0,
                pointerEvents: show ? "auto" : "none",
              }}
            >
              <SlideCard slide={slide} isCenter={off === 0} />
            </div>
          );
        })}

        {/* ← Arrow */}
        <button
          onClick={goBack}
          aria-label="Previous"
          className="absolute left-0.5 top-1/2 -translate-y-1/2 z-50
                     w-7 h-7 sm:w-8 sm:h-8 rounded-full
                     bg-white/90 dark:bg-slate-800/90 shadow-lg
                     border border-slate-200 dark:border-slate-700
                     flex items-center justify-center
                     text-slate-800 dark:text-white text-lg font-black
                     hover:scale-110 hover:border-indigo-400 transition-all"
        >‹</button>

        {/* → Arrow */}
        <button
          onClick={advance}
          aria-label="Next"
          className="absolute right-0.5 top-1/2 -translate-y-1/2 z-50
                     w-7 h-7 sm:w-8 sm:h-8 rounded-full
                     bg-white/90 dark:bg-slate-800/90 shadow-lg
                     border border-slate-200 dark:border-slate-700
                     flex items-center justify-center
                     text-slate-800 dark:text-white text-lg font-black
                     hover:scale-110 hover:border-indigo-400 transition-all"
        >›</button>
      </div>

      {/* ── Dot indicators ───────────────────────────────────── */}
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              center === i
                ? "w-6 h-1.5 bg-indigo-600"
                : "w-1.5 h-1.5 bg-slate-300 dark:bg-slate-600 hover:bg-indigo-400"
            }`}
          />
        ))}
      </div>

      {/* ── Category Buttons — visible on first screen ───────── */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
        {BUTTONS.map(btn =>
          btn.active ? (
            <Link
              key={btn.label}
              href={btn.href!}
              className="min-w-[72px] px-5 py-2 rounded-full text-sm font-extrabold
                         bg-white dark:bg-slate-900
                         text-slate-900 dark:text-white
                         border-2 border-slate-800 dark:border-slate-300
                         shadow-md hover:bg-indigo-600 hover:text-white
                         hover:border-indigo-600 hover:shadow-indigo-500/25
                         active:scale-95 transition-all duration-200 text-center"
            >
              {btn.label}
            </Link>
          ) : (
            <button
              key={btn.label}
              disabled
              className="min-w-[80px] px-3.5 py-1.5 rounded-full cursor-not-allowed
                         bg-rose-500 text-white shadow-sm opacity-90 text-center"
            >
              <span className="block text-[11px] font-semibold leading-tight">{btn.label}</span>
              <span className="block text-[8px] opacity-80 leading-tight">Coming Soon</span>
            </button>
          )
        )}
      </div>
    </section>
  );
}
