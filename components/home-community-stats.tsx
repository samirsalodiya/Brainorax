"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 12000, suffix: "+", label: "Students", detail: "have explored their strengths", tone: "mint" },
  { value: 200, suffix: "+", label: "Schools", detail: "are opening new pathways", tone: "blue" },
  { value: 20, suffix: "+", label: "Colleges", detail: "are guiding future choices", tone: "amber" },
] as const;

function CountUp({ value, active }: { value: number; active: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(value);
      return;
    }
    let frame = 0;
    const duration = 1500;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 4;
      setCount(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);

  return <>{count.toLocaleString("en-IN")}</>;
}

export function HomeCommunityStats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setActive(true);
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="home-community px-4 pb-6 pt-5 sm:px-6 sm:pb-8 sm:pt-6" aria-labelledby="community-title">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <div className="mx-auto mb-2 flex max-w-5xl items-center justify-center gap-4">
            <span className="hidden h-px w-16 bg-gradient-to-r from-transparent to-indigo-400 sm:block" />
            <h2 id="community-title" className="font-heading text-lg font-extrabold tracking-tight text-[#14254b] sm:text-2xl">A growing community exploring what comes next</h2>
            <span className="hidden h-px w-16 bg-gradient-to-l from-transparent to-indigo-400 sm:block" />
          </div>
          <p className="text-xs text-slate-600 sm:text-sm">Students, schools, and colleges use Brainorax to start meaningful career conversations.</p>
        </div>

        <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-5">
          {stats.map((item, index) => (
            <article key={item.label} className={`community-stat community-stat--${item.tone} community-stat--delay-${index + 1}`}>
              <div className="community-stat__ring" aria-label={`${item.value.toLocaleString("en-IN")}${item.suffix} ${item.label}`}>
                <span className="community-stat__orbit community-stat__orbit--one" aria-hidden="true" />
                <span className="community-stat__orbit community-stat__orbit--two" aria-hidden="true" />
                <span className="community-stat__core">
                  <strong><CountUp value={item.value} active={active} />{item.suffix}</strong>
                  <span>{item.label}</span>
                </span>
              </div>
              <p className="community-stat__detail">{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
