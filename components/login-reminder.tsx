"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/auth-client";

const REMINDER_INTERVAL = 2 * 60 * 1000;

export function LoginReminder() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    // This reminder is for saving assessment progress; avoid a session request
    // on public marketing pages where there is no in-progress test to save.
    if (!pathname?.startsWith("/assessment")) {
      setOpen(false);
      return;
    }

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const authPages = pathname === "/login" || pathname.startsWith("/login/") || pathname === "/signup" || pathname.startsWith("/signup/");

    const checkSession = async () => {
      try {
        const { user } = await api<{ user: { role: string } | null }>("/api/me?view=identity");
        if (!active) return;
        if (user) {
          setOpen(false);
          return;
        }
        if (authPages) {
          timer = setTimeout(checkSession, REMINDER_INTERVAL);
          return;
        }
        timer = setTimeout(async () => {
          try {
            const fresh = await api<{ user: { role: string } | null }>("/api/me?view=identity");
            if (!active) return;
            if (fresh.user) setOpen(false);
            else setOpen(true);
          } catch {
            if (active) timer = setTimeout(checkSession, REMINDER_INTERVAL);
          }
        }, REMINDER_INTERVAL);
      } catch {
        if (active) timer = setTimeout(checkSession, REMINDER_INTERVAL);
      }
    };

    const onAuthenticated = () => {
      if (active) setOpen(false);
    };
    window.addEventListener("brainorax:authenticated", onAuthenticated);
    void checkSession();

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      window.removeEventListener("brainorax:authenticated", onAuthenticated);
    };
  }, [pathname, cycle]);

  function dismiss() {
    setOpen(false);
    setCycle((value) => value + 1);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex min-h-dvh items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[10px]" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="login-reminder-title" style={{ width: "min(4in, calc(100vw - 2rem), calc(100dvh - 2rem))", height: "min(4in, calc(100vw - 2rem), calc(100dvh - 2rem))" }} className="relative flex shrink-0 flex-col justify-center overflow-hidden rounded-2xl border border-indigo-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
        <button type="button" onClick={dismiss} aria-label="Close reminder" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">×</button>
        <div className="mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-xl dark:bg-indigo-950">👋</div>
        <h2 id="login-reminder-title" className="pr-6 text-base font-black">Save your progress</h2>
        <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">Log in or create a free account to continue your assessment and keep your results in your dashboard.</p>
        <div className="mt-4 grid gap-2">
          <Link href="/login" className="rounded-full bg-indigo-600 px-4 py-2.5 text-center text-sm font-extrabold text-white hover:bg-indigo-500">Login</Link>
          <Link href="/signup" className="rounded-full border border-indigo-300 px-4 py-2.5 text-center text-sm font-extrabold text-indigo-700 hover:bg-indigo-50 dark:border-slate-600 dark:text-cyan-300 dark:hover:bg-slate-800">Create free account</Link>
          <button type="button" onClick={dismiss} className="rounded-full px-4 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Maybe later</button>
        </div>
      </div>
    </div>
  );
}
