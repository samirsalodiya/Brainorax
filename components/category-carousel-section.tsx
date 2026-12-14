"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";
import { HomeCommunityStats } from "@/components/home-community-stats";

const slides = [
  {
    label: "Class 9–10 – Early Career Discovery",
    title: "Big Dreams Start With Self-Discovery!",
    mobileTitleLines: ["Big Dreams Start With", "Self-Discovery!"],
    desktopTitleLines: ["Big Dreams Start With", "Self-Discovery!"],
    tagline: "Discover What You Love. Explore What You Can Become.",
    taglineLines: ["Discover What You Love.", "Explore What You Can Become."],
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
    mobileTitleLines: ["Your Future.", "Your Stream.", "Your Choice."],
    desktopTitleLines: ["Your Future.", "Your Stream.", "Your Choice."],
    tagline: "Make Smarter Subject Choices. Discover Careers That Match You.",
    taglineLines: ["Make Smarter Subject Choices.", "Discover Careers That Match You."],
    image: "/images/carousel/students-class-11-12-career.webp",
    mobileImage: "/images/carousel/students-class-11-12-career-mobile.webp",
    alt: "Class 11–12 student considering streams, subjects and careers",
    href: "/signup?class=11",
    cta: "Explore Class 11–12",
    position: "70% 25%",
  },
  {
    label: "After Graduation – Career Exploration",
    title: "Graduated. Now What?",
    mobileTitleLines: ["Graduated.", "Now What?"],
    desktopTitleLines: ["Graduated.", "Now What?"],
    tagline: "Explore Your Options. Discover Your Direction. Build Your Future.",
    taglineLines: ["Explore Your Options. Discover Your", "Direction. Build Your Future."],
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
    mobileTitleLines: ["Degree Complete.", "Career Confused?"],
    desktopTitleLines: ["Degree Complete.", "Career Confused?"],
    tagline: "Find Your Strengths. Discover Your Potential. Choose Your Next Move.",
    taglineLines: ["Find Your Strengths. Discover Your", "Potential. Choose Your Next Move."],
    image: "/images/carousel/after_graduate_confusion.webp",
    mobileImage: "/images/carousel/after_graduate_confusion_mobile.webp",
    alt: "Graduate thinking about jobs, higher studies and the next career step",
    href: "/signup?class=graduate",
    cta: "Find Your Next Move",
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

function renderHeadlineLines(headline: string, lines: string[]) {
  return lines.map((line, lineIndex) => {
    const start = lines.slice(0, lineIndex).reduce((length, previousLine) => length + previousLine.length, lineIndex);
    return <Fragment key={line}>{headline.slice(start, start + line.length)}{lineIndex < lines.length - 1 ? <br /> : null}</Fragment>;
  });
}

function HeroMotionGraphics({ slideIndex, activeIndex, visibleCount }: { slideIndex: number; activeIndex: number; visibleCount: number }) {
  const labelSets = [
    ["Learning", "Careers", "Goals"],
    ["Subjects", "Streams", "Choices"],
    ["Interests", "Strengths", "Careers"],
    ["Skills", "Options", "Direction"],
  ];
  const iconSets = [
    [
      "M2.5 8 12 3l9.5 5-9.5 5-9.5-5Zm3.5 2v5.5c3.7 3 8.3 3 12 0V10M19 9v5",
      "M3 8h18v12H3zM8 8V5h8v3M3 13h18M10 13v2h4v-2",
      "M12 3v3m0 12v3m9-9h-3M6 12H3m15.36-6.36-2.12 2.12m-8.48 8.48-2.12 2.12m12.72 0-2.12-2.12M7.64 7.64 5.52 5.52M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z",
    ],
    [
      "M3 5h18v14H3zM7 9h10M7 13h7",
      "M12 3v18m-9-9h18M5.6 5.6l12.8 12.8m0-12.8L5.6 18.4",
      "M4 19 20 5M7 5h13v13",
    ],
    [
      "M12 3v18m-9-9h18m-15.36-6.36 12.72 12.72m0-12.72L5.64 18.36M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
      "M4 19 20 5M7 5h13v13",
      "M5 4h14v16H5zM9 8h6m-6 4h6m-6 4h3",
    ],
    [
      "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm6 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
      "M4 19 20 5M7 5h13v13",
      "M3 7.5h18v12H3zM8 7.5V5h8v2.5M3 12h18",
    ],
  ];
  const paths = iconSets[slideIndex] || iconSets[0];
  const labels = labelSets[slideIndex] || labelSets[0];
  return (
    <div className={`hero-motion hero-motion--${slideIndex}`} aria-hidden="true">
      {paths.map((path, index) => (
        <span key={`${slideIndex}-${index}`} className={`hero-motion__badge hero-motion__badge--${index + 1} ${index < visibleCount ? "hero-motion__badge--visible" : ""} ${index === activeIndex ? "hero-motion__badge--active" : ""}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d={path} />
          </svg>
          <span>{labels[index]}</span>
        </span>
      ))}
    </div>
  );
}

export function CategoryCarouselSection() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [activeGraphic, setActiveGraphic] = useState(0);
  const [visibleGraphics, setVisibleGraphics] = useState(1);
  const [typedHeadline, setTypedHeadline] = useState("");
  const [typedTagline, setTypedTagline] = useState("");
  const [headlineComplete, setHeadlineComplete] = useState(false);
  const [taglineComplete, setTaglineComplete] = useState(false);
  const [boxesComplete, setBoxesComplete] = useState(false);
  const { lang } = useLanguage();
  const [translatedSlides, setTranslatedSlides] = useState<string[]>([]);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (lang === "en") {
      setTranslatedSlides([]);
      return;
    }

    let active = true;
    const source = slides.flatMap((slide) => [slide.label, slide.title, slide.tagline, slide.alt, slide.cta]);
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

  const localized = (slideIndex: number, fieldIndex: number, fallback: string) =>
    translatedSlides[slideIndex * 5 + fieldIndex] || fallback;

  const activeHeadline = localized(current, 1, slides[current].title);
  const activeTagline = localized(current, 2, slides[current].tagline);

  useEffect(() => {
    setTypedHeadline("");
    setTypedTagline("");
    setHeadlineComplete(false);
    setTaglineComplete(false);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedHeadline(activeHeadline);
      setHeadlineComplete(true);
      return;
    }

    let position = 0;
    const timer = window.setInterval(() => {
      position += 1;
      setTypedHeadline(activeHeadline.slice(0, position));
      if (position >= activeHeadline.length) {
        window.clearInterval(timer);
        setHeadlineComplete(true);
      }
    }, 28);
    return () => window.clearInterval(timer);
  }, [activeHeadline]);

  useEffect(() => {
    if (!headlineComplete) {
      setTypedTagline("");
      setTaglineComplete(false);
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedTagline(activeTagline);
      setTaglineComplete(true);
      return;
    }

    let position = 0;
    const timer = window.setInterval(() => {
      position += 1;
      setTypedTagline(activeTagline.slice(0, position));
      if (position >= activeTagline.length) {
        window.clearInterval(timer);
        setTaglineComplete(true);
      }
    }, 28);
    return () => window.clearInterval(timer);
  }, [activeTagline, headlineComplete]);

  useEffect(() => {
    setActiveGraphic(0);
    setVisibleGraphics(1);
    setBoxesComplete(false);
  }, [current]);

  useEffect(() => {
    if (paused || boxesComplete) return;
    const timer = window.setTimeout(() => {
      if (activeGraphic < 2) {
        setActiveGraphic((index) => index + 1);
        setVisibleGraphics((count) => count + 1);
      }
      else setBoxesComplete(true);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [paused, current, activeGraphic, boxesComplete]);

  useEffect(() => {
    if (paused || !taglineComplete || !boxesComplete) return;
    const timer = window.setTimeout(() => setCurrent((index) => (index + 1) % slides.length), 350);
    return () => window.clearTimeout(timer);
  }, [paused, taglineComplete, boxesComplete]);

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
          if (Math.abs(delta) > 40) {
            if (delta > 0) next();
            else previous();
          }
          touchStartX.current = null;
          setPaused(false);
        }}
      >
        <div className="relative isolate h-[390px] min-h-[360px] max-h-[430px] overflow-hidden bg-slate-950 sm:h-[clamp(290px,40vh,430px)] sm:min-h-[290px]">
          {slides.map((slide, index) => (
            <div
              key={slide.label}
              className={`absolute inset-0 z-0 bg-[#061735] transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${current === index ? "opacity-100" : "opacity-0"}`}
              aria-hidden={current !== index}
            >
              <picture className="absolute inset-y-0 right-0 block h-full w-[56%] sm:w-[54%]">
                <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                { }
                <img
                  src={slide.image}
                  alt={localized(index, 3, slide.alt)}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: slide.position }}
                  loading={index === current ? "eager" : "lazy"}
                  fetchPriority={index === current ? "high" : "auto"}
                  decoding="async"
                />
              </picture>
            </div>
          ))}

          <HeroMotionGraphics slideIndex={current} activeIndex={activeGraphic} visibleCount={visibleGraphics} />

          <div className="hero-image-overlay pointer-events-none absolute inset-0 z-[1]" />
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />

          {slides.map((slide, index) => (
            <div
              key={`${slide.label}-copy`}
              className={`absolute inset-0 z-[2] flex items-center px-6 transition-opacity duration-1000 ease-in-out motion-reduce:transition-none sm:px-14 md:px-20 lg:px-[14vw] ${current === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={current !== index}
            >
              <div className="w-[78%] pb-6 text-white sm:w-[56%] sm:pb-4">
                <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[0.12em] text-orange-300 sm:mb-3 sm:text-sm">
                  {localized(index, 0, slide.label)}
                </p>
                <span className="mb-3 block h-1 w-16 rounded-full bg-orange-400" />
                <h1 className="max-w-[15ch] font-heading text-[clamp(23px,2.8vw,36px)] font-extrabold leading-[1.05] tracking-tight drop-shadow-lg">
                  {(() => {
                    const headline = index === current ? typedHeadline : localized(index, 1, slide.title);
                    if (lang !== "en" || !slide.mobileTitleLines) return headline;

                    return (
                      <>
                        <span className="sm:hidden">{renderHeadlineLines(headline, slide.mobileTitleLines)}</span>
                        <span className="hidden sm:inline">{slide.desktopTitleLines ? renderHeadlineLines(headline, slide.desktopTitleLines) : headline}</span>
                      </>
                    );
                  })()}
                </h1>
                <p className="mt-3 max-w-[54ch] text-[11px] font-medium leading-relaxed text-white/95 drop-shadow sm:mt-3 sm:block sm:text-sm">
                  {lang === "en" && slide.taglineLines
                    ? renderHeadlineLines(index === current ? typedTagline : localized(index, 2, slide.tagline), slide.taglineLines)
                    : index === current ? typedTagline : localized(index, 2, slide.tagline)}
                </p>
                <Link
                  href={slide.href}
                  tabIndex={current === index ? 0 : -1}
                  className="mt-4 inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-2.5 text-[11px] font-extrabold text-white shadow-[0_10px_30px_rgba(249,115,22,.4)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_36px_rgba(249,115,22,.55)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:mt-4 sm:min-h-10 sm:px-7 sm:text-sm"
                >
                  {localized(index, 4, slide.cta)} <span aria-hidden="true" className="ml-2">→</span>
                </Link>
              </div>
            </div>
          ))}

          <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2 sm:bottom-6" aria-label="Choose a slide">
            {slides.map((slide, index) => (
              <button key={slide.label} type="button" aria-label={`Show slide ${index + 1}`} aria-current={current === index ? "true" : undefined} onClick={() => go(index)} className={`h-1.5 rounded-full transition-all duration-300 ${current === index ? "w-8 bg-amber-300" : "w-2 bg-white/55 hover:bg-white"}`} />
            ))}
          </div>
        </div>
      </section>

      <HomeCommunityStats />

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
