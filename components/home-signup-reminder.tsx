"use client";

import { useEffect, useState } from "react";
import { AuthForm } from "@/components/auth-form";

const REMINDER_INTERVAL_MS = 150_000;

export function HomeSignupReminder() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let repeatTimer: number | undefined;
    const firstReminder = window.setTimeout(() => {
      setOpen(true);
      repeatTimer = window.setInterval(() => setOpen(true), REMINDER_INTERVAL_MS);
    }, REMINDER_INTERVAL_MS);

    return () => {
      window.clearTimeout(firstReminder);
      if (repeatTimer !== undefined) window.clearInterval(repeatTimer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <section
        aria-labelledby="home-signup-reminder-title"
        aria-modal="true"
        className="relative my-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-white/70 bg-white shadow-[0_28px_90px_rgba(15,23,42,0.35)] dark:border-slate-700 dark:bg-slate-950 sm:rounded-[32px]"
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:px-7">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-indigo-600 dark:text-cyan-300">Brainorax career discovery</p>
            <h2 id="home-signup-reminder-title" className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">Create your Brainorax account</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">Save your progress and explore guidance for your category.</p>
          </div>
          <button
            aria-label="Close signup popup"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xl font-semibold text-slate-500 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            onClick={() => setOpen(false)}
            type="button"
          >
            ×
          </button>
        </div>
        <div className="p-3 sm:p-5">
          <AuthForm mode="signup" embedded redirectAuthenticated={false} />
        </div>
      </section>
    </div>
  );
}
