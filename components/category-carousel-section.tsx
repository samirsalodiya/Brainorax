"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";

const SLIDES = [
  {
    label: "Class 9–10 Students",
    punchline: "Confused about your next step? Find a direction that fits you.",
    image: "/images/carousel/students-class-9-10.webp",
    mobileImage: "/images/carousel/students-class-9-10-mobile.webp",
    alt: "Student thinking about her future while studying",
    href: "/signup?class=9",
    cta: "Explore Class 9–10",
    position: "70% 25%",
  },
  {
    label: "Class 11–12 Students",
    punchline: "Not sure which career to choose? Find a path that fits your strengths.",
    image: "/images/carousel/students-class-11-12.webp",
    mobileImage: "/images/carousel/students-class-11-12-mobile.webp",
    alt: "Class 11 and 12 student considering her future",
    href: "/signup?class=11",
    cta: "Explore Class 11–12",
    position: "70% 25%",
  },
  {
    label: "Parents",
    punchline: "Help your child choose with more clarity and confidence.",
    image: "/images/carousel/parents-family.webp",
    mobileImage: "/images/carousel/parents-family-mobile.webp",
    alt: "Parents supporting their child's education and career choices",
    href: "/signup?class=9",
    cta: "Explore student guidance",
    position: "70% 25%",
  },
  {
    label: "Job Seekers",
    punchline: "Find a career path that matches your strengths.",
    image: "/images/carousel/job-seekers.webp",
    mobileImage: "/images/carousel/job-seekers-mobile.webp",
    alt: "A job seeker planning a career path",
    href: "/signup?class=jobseeker",
    cta: "Explore your next step",
    position: "70% 25%",
  },
  {
    label: "Working Professionals",
    punchline: "Plan your next career move with confidence.",
    image: "/images/carousel/working-professionals.webp",
    mobileImage: "/images/carousel/working-professionals-mobile.webp",
    alt: "A working professional planning career growth",
    href: "/signup",
    cta: "Explore your next step",
    position: "70% 25%",
  },
  {
    label: "Business Owners",
    punchline: "Discover the strengths that can move your business forward.",
    image: "/images/carousel/slide-6.webp",
    mobileImage: "/images/carousel/slide-6-mobile.webp",
    alt: "Business owner reviewing plans for future growth",
    href: "/signup",
    cta: "Explore your next step",
    position: "70% 25%",
  },
];

export function CategoryCarouselSection() {
  const [current, setCurrent] = useState(0);
  const { lang } = useLanguage();
  const [translatedSlides, setTranslatedSlides] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    if (lang === "en") {
      setTranslatedSlides([]);
      return;
    }

    const source = SLIDES.flatMap((slide) => [slide.label, slide.punchline, slide.alt, slide.cta]);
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
    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % SLIDES.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);

  const localized = (slideIndex: number, fieldIndex: number, fallback: string) =>
    translatedSlides[slideIndex * 4 + fieldIndex] || fallback;

  return (
    <section
      className="w-full"
      aria-roledescription="carousel"
      aria-label="Brainorax career discovery categories"
    >
      <div className="relative isolate h-[100svh] min-h-[540px] max-h-[980px] overflow-hidden bg-slate-950">
        {SLIDES.map((slide, index) => (
          <div
            key={slide.label}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              current === index ? "z-0 opacity-100" : "z-[-1] opacity-0"
            }`}
            aria-hidden={current !== index}
          >
            {current === index && (
              <picture className="absolute inset-0 block h-full w-full">
                <source media="(max-width: 767px)" srcSet={slide.mobileImage} type="image/webp" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.image}
                  alt={localized(index, 2, slide.alt)}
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

        {SLIDES.map((slide, index) => (
          <div
            key={`${slide.label}-copy`}
            className={`absolute inset-0 z-[2] flex items-center px-8 transition-opacity duration-700 ease-in-out sm:px-14 md:px-20 lg:px-[9vw] ${
              current === index ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            translate="yes"
            aria-hidden={current !== index}
          >
            <div className="max-w-[min(620px,76vw)] pb-5 text-white">
              <p className="mb-4 text-[14.4px] font-bold uppercase tracking-[0.18em] text-amber-100 sm:text-[16.8px]">
                {localized(index, 0, slide.label)}
              </p>
              <h1
                className="max-w-[60ch] font-heading font-semibold leading-tight tracking-tight drop-shadow-lg"
                style={{ fontSize: "clamp(26px, 3vw, 42px)" }}
              >
                {localized(index, 1, slide.punchline)}
              </h1>
              <Link
                href={slide.href}
                tabIndex={current === index ? 0 : -1}
                className="mt-3.5 inline-flex min-h-5 min-w-20 items-center justify-center rounded-full bg-amber-100 px-2.5 py-1 text-[10.5px] font-extrabold text-slate-950 shadow-[0_5px_15px_rgba(0,0,0,0.22)] transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-xs"
              >
                {localized(index, 3, slide.cta)}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
