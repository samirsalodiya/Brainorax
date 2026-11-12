"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const audiences = [
  {
    id: "jobseekers",
    label: "For Jobseekers",
    icon: "♙",
    title: "Find Your Next Opportunity",
    description:
      "Explore 10 lakh+ job vacancies across sectors, cities, and skill levels — from freshers to experienced professionals.",
    points: ["Government & private jobs", "AI resume + interview coach"],
    image: "/images/carousel/Student-Professionals.webp",
    alt: "Jobseekers exploring career and employment opportunities",
  },
  {
    id: "employers",
    label: "For Employers",
    icon: "▰",
    title: "Hire The Right Talent",
    description:
      "Post jobs, search candidates and take part in job fairs — all in one place, free for every employer.",
    points: ["Free job posting", "Candidate search"],
    image: "/images/carousel/Two-Man-Business-Team.webp",
    alt: "Employers connecting with candidates and hiring teams",
  },
  {
    id: "counsellors",
    label: "For Counsellors",
    icon: "♧",
    title: "Guide Careers That Matter",
    description:
      "Offer one-on-one career guidance to jobseekers across India through the NCS counsellor portal.",
    points: ["Online sessions", "Flexible slots"],
    image: "/images/carousel/Duo-with-UI-Cards-.webp",
    alt: "Career counsellors guiding people through career choices",
    secondary: "Find a Counsellor",
  },
];

export function AudienceJourney() {
  const [active, setActive] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const audience = audiences[active];
  const copy = `${audience.title}\n${audience.description}`;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % audiences.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setVisibleChars(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisibleChars(copy.length);
      return;
    }

    let index = 0;
    const timer = window.setInterval(() => {
      index += 2;
      setVisibleChars(Math.min(index, copy.length));
      if (index >= copy.length) window.clearInterval(timer);
    }, 18);
    return () => window.clearInterval(timer);
  }, [active, copy]);

  const typedTitle = copy.slice(0, visibleChars).split("\n")[0] ?? "";
  const typedDescription = copy.slice(0, visibleChars).split("\n")[1] ?? "";

  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 py-10 md:py-14" aria-label="Choose your audience">
      <div className="mx-auto mb-5 max-w-3xl px-4 text-center">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-indigo-600 dark:text-cyan-400">
          Brainorax · Career discovery
        </p>
        <h2 className="mt-2 font-heading text-3xl font-black text-slate-900 dark:text-white md:text-4xl">
          Start your journey
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Choose the path that fits you. Explore guidance and opportunities at your own pace.
        </p>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-center gap-2 px-3" role="tablist" aria-label="Audience type">
        {audiences.map((item, index) => (
          <button
            key={item.id}
            id={`audience-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={active === index}
            aria-controls="audience-panel"
            onClick={() => setActive(index)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${active === index ? "bg-amber-200 text-slate-900 shadow-sm" : "text-slate-700 hover:bg-amber-100 dark:text-slate-200 dark:hover:bg-slate-800"}`}
          >
            <span aria-hidden="true" className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>

      <div
        id="audience-panel"
        role="tabpanel"
        aria-labelledby={`audience-tab-${audience.id}`}
        className="relative isolate w-full overflow-hidden bg-white shadow-[0_20px_55px_rgba(36,48,103,.18)] md:rounded-3xl"
      >
        <div key={audience.id} className="relative w-full animate-[fade-in_.65s_ease-out]">
          <div className="relative h-44 w-full bg-slate-100 sm:h-56 md:h-[clamp(280px,26vw,380px)]">
            {/* Local banner art is intentionally full-bleed; mobile keeps the people visible. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={audience.image} alt={audience.alt} className="absolute inset-0 h-full w-full object-cover object-[78%_center] md:object-center" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-amber-200/95 via-amber-200/85 to-transparent md:block" />
          </div>
          <div className="relative z-10 bg-gradient-to-br from-amber-100 via-amber-50 to-indigo-100 p-5 sm:p-7 md:absolute md:inset-y-0 md:left-0 md:flex md:w-[58%] md:items-center md:bg-none md:p-10">
            <div className="max-w-xl">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-700 sm:text-xs">{audience.label}</p>
              <h3 className="mt-2 min-h-[2.2em] font-heading text-xl font-black leading-tight text-slate-950 sm:text-3xl md:text-4xl">
                {typedTitle}<span className="ml-0.5 inline-block h-[.9em] w-[2px] animate-pulse bg-indigo-900 align-[-.08em]" aria-hidden="true" />
              </h3>
              <p className="mt-2 min-h-[2.6em] max-w-lg text-xs leading-relaxed text-slate-800 sm:text-sm md:text-base">{typedDescription}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {audience.points.map((point) => (
                  <span key={point} className="rounded-full border border-white/80 bg-white/85 px-3 py-1.5 text-[10px] font-semibold text-slate-800 shadow-sm sm:text-xs md:text-sm">{point}</span>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Link href="/signup" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#082d69] px-5 py-2.5 text-xs font-extrabold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#06428f] hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:min-h-12 sm:px-6 sm:text-sm">
                  Login / Register <span aria-hidden="true">→</span>
                </Link>
                {audience.secondary ? (
                  <Link href="/signup" className="text-xs font-bold text-[#082d69] underline decoration-1 underline-offset-4 transition-colors hover:text-indigo-800 sm:text-sm">{audience.secondary}</Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
