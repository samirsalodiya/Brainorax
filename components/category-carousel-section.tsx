"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";

const slides = [
  {
    label: "After Graduation – Career Exploration",
    title: "Graduated. Now What?",
    tagline: "Explore Your Options. Discover Your Direction. Build Your Future.",
    description: "For graduates exploring career paths and opportunities.",
    image: "/images/carousel/after_graduate.webp",
    mobileImage: "/images/carousel/after_graduate_mobile.webp",
    alt: "Graduate exploring career paths after completing a degree",
    href: "/signup?class=graduate",
    cta: "Explore Your Options",
    position: "70% 25%",
  },
  {
    label: "After Graduation – Career Confusion",
    title: "Degree Complete. Career Confused?",
    tagline: "Find Your Strengths. Discover Your Potential. Choose Your Next Move.",
    description: "For graduates unsure about jobs, higher studies or their next step.",
    image: "/images/carousel/after_graduate_confusion.webp",
    mobileImage: "/images/carousel/after_graduate_confusion_mobile.webp",
    alt: "Graduate thinking about jobs, higher studies and the next career step",
    href: "/signup?class=graduate",
    cta: "Find Your Next Move",
    position: "70% 25%",
  },
  {
    label: "Class 9–10 – Early Career Discovery",
    title: "Big Dreams Start With Self-Discovery!",
    tagline: "Discover What You Love. Explore What You Can Become.",
    description: "For students beginning to discover their interests, strengths and talents.",
    image: "/images/carousel/students-class-9-10.webp",
    mobileImage: "/images/carousel/students-class-9-10-mobile.webp",
    alt: "Class 9–10 student discovering interests, strengths and talents",
    href: "/signup?class=9",
    cta: "Explore Class 9–10",
    position: "70% 25%",
  },
  {
    label: "Class 11–12 – Stream & Career Decisions",
    title: "Your Future. Your Stream. Your Choice.",
    tagline: "Make Smarter Subject Choices. Discover Careers That Match You.",
    description: "For students deciding their stream, subjects, courses and future career.",
    image: "/images/carousel/students-class-11-12-career.webp",
    mobileImage: "/images/carousel/students-class-11-12-career-mobile.webp",
    alt: "Class 11–12 student considering streams, subjects and careers",
    href: "/signup?class=11",
    cta: "Explore Class 11–12",
    position: "70% 25%",
  },
];

const quickLinks = [
  { label: "School", href: "/school/register", icon: "▦", hint: "Create a school workspace", tone: "from-amber-500 to-orange-500" },
  { label: "Partner", href: "/partner", icon: "♙", hint: "Explore partner program", tone: "from-cyan-500 to-blue-600" },
  { label: "Class 9–10", href: "/signup?class=9", icon: "✦", hint: "Register for Class 9–10", tone: "from-violet-500 to-indigo-500" },
  { label: "Class 11–12", href: "/signup?class=11", icon: "↗", hint: "Register for Class 11–12", tone: "from-cyan-500 to-blue-600" },
  { label: "After Graduate", href: "/signup?class=graduate", icon: "◎", hint: "Register after graduation", tone: "from-amber-500 to-orange-500" },
];

export function CategoryCarouselSection() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [typedHeadline, setTypedHeadline] = useState("");
  const { lang } = useLanguage();
  const [translatedSlides, setTranslatedSlides] = useState<string[]>([]);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (lang === "en") {
      setTranslatedSlides([]);
      return;
    }

    let active = true;
    const source = slides.flatMap((slide) => [slide.label, slide.title, slide.tagline, slide.description, slide.alt, slide.cta]);
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts: source, target: lang }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (active && Array.isArray(data.translations) && data.translations.length === source.length) {
          setTranslatedSlides(data.translations);
        }
      })
      .catch(() => { if (active) setTranslatedSlides([]); });

    return () => { active = false; };
  }, [lang]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setCurrent((index) => (index + 1) % slides.length), 4000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const localized = (slideIndex: number, fieldIndex: number, fallback: string) =>
    translatedSlides[slideIndex * 6 + fieldIndex] || fallback;
  const activeHeadline = localized(current, 1, slides[current].title);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setTypedHeadline(activeHeadline);
      return;
    }

    setTypedHeadline("");
    let position = 0;
    const timer = window.setInterval(() => {
      position += 1;
      setTypedHeadline(activeHeadline.slice(0, position));
      if (position >= activeHeadline.length) window.clearInterval(timer);
    }, 32);

    return () => window.clearInterval(timer);
  }, [activeHeadline]);

  const go = (index: number) => setCurrent((index + slides.length) % slides.length);
  const previous = () => go(current - 1);
  const next = () => go(current + 1);

  return (
    <>
        <section
        className="w-full"
        aria-roledescription="carousel"
        aria-label="Brainorax career discovery categories"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
        }}
        onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; setPaused(true); }}
        onTouchEnd={(event) => {
          if (touchStartX.current === null) return;
          const delta = touchStartX.current - (event.changedTouches[0]?.clientX ?? touchStartX.current);
          if (Math.abs(delta) > 40) delta > 0 ? next() : previous();
          touchStartX.current = null;
          setPaused(false);
        }}
      >
        <div className="relative isolate h-[58svh] min-h-[390px] max-h-[540px] overflow-hidden bg-slate-950 sm:h-[100svh] sm:min-h-[540px] sm:max-h-[980px]">
          {slides.map((slide, index) => (
            <div
              key={slide.label}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${current === index ? "z-0 opacity-100" : "z-[-1] opacity-0"}`}
              aria-hidden={current !== index}
            >
              {current === index && (
                <picture className="absolute inset-0 block h-full w-full">
                  <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.image}
                    alt={localized(index, 4, slide.alt)}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: slide.position }}
                    loading="eager"
                    fetchPriority={index === 0 ? "high" : "auto"}
                    decoding="async"
                  />
                </picture>
              )}
            </div>
          ))}

          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-slate-950/75 via-slate-950/40 to-slate-950/5" />
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />

          {slides.map((slide, index) => (
            <div
              key={`${slide.label}-copy`}
              className={`absolute inset-0 z-[2] flex items-center px-6 transition-opacity duration-700 ease-in-out sm:px-14 md:px-20 lg:px-[9vw] ${current === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={current !== index}
            >
              <div className="max-w-[min(620px,82vw)] pb-3 text-white sm:pb-5">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-100 sm:mb-3 sm:text-sm">
                  {localized(index, 0, slide.label)}
                </p>
                <h1 className="max-w-[60ch] font-heading text-[clamp(24px,4.6vw,40px)] font-semibold leading-tight tracking-tight drop-shadow-lg">
                  {index === current ? typedHeadline : localized(index, 1, slide.title)}
                </h1>
                <p className="mt-2 max-w-[58ch] text-sm font-semibold leading-snug text-orange-50 drop-shadow sm:mt-3 sm:text-lg">
                  {localized(index, 2, slide.tagline)}
                </p>
                <p className="mt-1 max-w-[54ch] text-xs leading-relaxed text-white/90 drop-shadow sm:mt-2 sm:text-sm">
                  {localized(index, 3, slide.description)}
                </p>
                <Link
                  href={slide.href}
                  tabIndex={current === index ? 0 : -1}
                  className="mt-3 inline-flex min-h-12 min-w-[7.2rem] items-center justify-center rounded-full bg-orange-200 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-[0_5px_15px_rgba(0,0,0,0.22)] transition hover:-translate-y-0.5 hover:bg-orange-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:mt-4 sm:min-h-[54px] sm:min-w-[7.2rem] sm:px-7 sm:text-base"
                >
                  {localized(index, 5, slide.cta)} <span aria-hidden="true" className="ml-2">→</span>
                </Link>
              </div>
            </div>
          ))}

          <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2 sm:bottom-7" aria-label="Choose a slide">
            {slides.map((slide, index) => (
              <button key={slide.label} type="button" aria-label={`Show slide ${index + 1}`} aria-current={current === index ? "true" : undefined} onClick={() => go(index)} className={`h-1.5 rounded-full transition-all duration-300 ${current === index ? "w-8 bg-amber-300" : "w-2 bg-white/55 hover:bg-white"}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 -mt-1 rounded-t-[28px] bg-white px-3 pb-8 pt-5 shadow-[0_-10px_32px_rgba(255,255,255,.45)] dark:bg-slate-950 sm:rounded-t-[40px] sm:px-6 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-6xl rounded-[24px] border border-slate-200 bg-slate-50/80 p-3 shadow-[0_12px_32px_rgba(15,23,42,.07)] dark:border-slate-800 dark:bg-slate-900/80 sm:rounded-[30px] sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3 px-1 sm:mb-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[.2em] text-indigo-600 sm:text-[10px]">Brainorax dashboard</p>
              <h2 className="mt-0.5 font-heading text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">Explore a section</h2>
            </div>
            <span className="hidden rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300 sm:inline-flex">Quick links</span>
          </div>
          <nav aria-label="Brainorax dashboard shortcuts" className="grid grid-cols-3 gap-2 sm:gap-3 xl:grid-cols-5">
            {quickLinks.map((item) => (
              <Link key={item.label} href={item.href} className="group relative isolate flex min-h-[92px] flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white px-2 py-3 text-center shadow-[0_5px_18px_rgba(15,23,42,.06)] transition-all duration-300 ease-out before:absolute before:inset-x-8 before:top-0 before:h-0.5 before:rounded-full before:bg-gradient-to-r before:from-violet-500 before:via-indigo-500 before:to-cyan-400 before:opacity-0 before:transition-opacity before:duration-300 hover:-translate-y-1.5 hover:scale-[1.015] hover:border-indigo-300 hover:bg-gradient-to-br hover:from-white hover:via-indigo-50 hover:to-cyan-50 hover:shadow-[0_24px_50px_-20px_rgba(79,70,229,.42)] hover:ring-1 hover:ring-indigo-300/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-cyan-700 dark:hover:from-slate-900 dark:hover:via-indigo-950/70 dark:hover:to-cyan-950/50 motion-reduce:transition-none hover:before:opacity-100 sm:min-h-[112px] sm:rounded-[20px]">
                <span className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.tone} text-lg font-black text-white shadow-[0_5px_12px_rgba(79,70,229,.22)] transition-all duration-300 ease-out group-hover:scale-110 group-hover:rotate-[-4deg] group-hover:shadow-[0_10px_22px_rgba(79,70,229,.35)] motion-reduce:transition-none`} aria-hidden="true">{item.icon}</span>
                <span className="relative z-10 text-[10px] font-extrabold leading-tight text-slate-800 transition-colors duration-300 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-cyan-200 sm:text-xs">{item.label}</span>
                <span className="relative z-10 hidden text-[10px] text-slate-500 transition-colors duration-300 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200 sm:block">{item.hint}</span>
              </Link>
            ))}
          </nav>

          <div className="mx-auto mt-6 max-w-4xl text-center sm:mt-8">
            <h2 className="font-heading text-2xl font-extrabold leading-tight text-slate-950 dark:text-white sm:text-3xl lg:text-4xl">
              Discover Your Strengths with AI. <span className="bg-gradient-to-r from-violet-600 to-cyan-500 bg-clip-text text-transparent">Choose Your Future.</span>
            </h2>
            <p className="mx-auto mt-2 max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
              Try a free 10-question preview. Explore your full category assessment and career guidebook when you are ready.
            </p>
            <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">Guidance recommendations only.</p>
          </div>

          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row sm:gap-3">
            <Link
              href="/demo"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-blue-500 px-6 py-3 text-center text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(79,70,229,.22)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(79,70,229,.3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Try 10-Question Test Demo
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-indigo-200 bg-white px-6 py-3 text-center text-sm font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-800"
            >
              Already Registered? Login
            </Link>
          </div>

        </div>
      </section>
    </>
  );
}
