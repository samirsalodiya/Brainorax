"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/auth-client";

const REMINDER_INTERVAL = 2 * 60 * 1000;

export function LoginReminder() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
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
      <section role="dialog" aria-modal="true" aria-labelledby="login-reminder-title" className="relative w-full max-w-md rounded-2xl border border-indigo-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:p-8">
        <button type="button" onClick={dismiss} aria-label="Close reminder" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">×</button>
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-2xl dark:bg-indigo-950">👋</div>
        <h2 id="login-reminder-title" className="pr-8 text-xl font-black">Save your progress</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Log in or create a free account to continue your assessment and keep your results in your dashboard.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => router.push("/login")} className="rounded-full bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-indigo-500">Login</button>
          <button type="button" onClick={() => router.push("/signup")} className="rounded-full border border-indigo-300 px-5 py-3 text-sm font-extrabold text-indigo-700 hover:bg-indigo-50 dark:border-slate-600 dark:text-cyan-300 dark:hover:bg-slate-800">Create free account</button>
          <button type="button" onClick={dismiss} className="rounded-full px-4 py-3 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Maybe later</button>
        </div>
      </section>
    </div>
  );
}
