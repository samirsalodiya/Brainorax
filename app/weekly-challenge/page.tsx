"use client";

import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { api } from "@/lib/auth-client";

type Account = { name: string; role: string };

const courseUrl = "/life365/Brainorax_January_16H_Unlock.html";

export default function WeeklyChallengePage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [identityLoaded, setIdentityLoaded] = useState(false);
  const [frameHeight, setFrameHeight] = useState(0);
  const frameHost = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    api<{ user: Account | null }>("/api/me?view=identity")
      .then(({ user }) => { if (active) setAccount(user); })
      .catch(() => { if (active) setAccount(null); })
      .finally(() => { if (active) setIdentityLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!identityLoaded || !frameHost.current) return;
    const host = frameHost.current;
    const updateHeight = () => {
      const height = Math.round(host.getBoundingClientRect().height);
      if (height > 0) setFrameHeight(height);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(host);
    window.addEventListener("resize", updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [identityLoaded, account]);

  const course = <iframe
    title="Brainorax LIFE365 · January personality development course"
    src={courseUrl}
    className="block w-full min-h-0 border-0 bg-white"
    style={{ height: frameHeight > 0 ? `${frameHeight}px` : "calc(100dvh - 7.5rem)" }}
    allow="clipboard-write"
  />;

  if (!identityLoaded) return <div className="p-10 text-center font-bold text-indigo-600">Opening your daily practice course…</div>;

  if (account) return <AppShell name={account.name} role={account.role} fullHeight>
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      <div ref={frameHost} className="min-h-0 w-full flex-1 overflow-hidden">{course}</div>
    </div>
  </AppShell>;

  return <>
    <SiteNav />
    <main className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col px-2 py-2 sm:px-4 sm:py-4">
      <div ref={frameHost} className="min-h-0 w-full flex-1 overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
        {course}
      </div>
    </main>
    <SiteFooter />
  </>;
}
