"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type InstallAppShortcutProps = { placement?: "header" | "floating" | "nav"; className?: string };

export function InstallAppShortcut({ placement = "floating", className = "" }: InstallAppShortcutProps) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    const handleInstallRequest = () => { void installApp(); };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    window.addEventListener("brainorax:install-app", handleInstallRequest);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
      window.removeEventListener("brainorax:install-app", handleInstallRequest);
    };
  }, [installPrompt, isIos, isInstalled]);

  async function installApp() {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    const promptEvent = installPrompt;
    setInstallPrompt(null);
    try {
      const promptResult = promptEvent.prompt();
      await promptResult;
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") setIsInstalled(true);
      else setShowInstructions(true);
    } catch {
      setShowInstructions(true);
    }
  }

  if (isInstalled) return null;

  const buttonClass = placement === "nav"
    ? "group flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold text-slate-600 dark:text-slate-300"
    : placement === "header"
    ? "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/50 bg-white/25 px-2 text-current shadow-sm transition hover:bg-white/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-2.5"
    : "fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-3 z-40 inline-flex h-12 items-center justify-center gap-2 rounded-full border border-indigo-300/70 bg-white px-3 text-indigo-700 shadow-lg shadow-indigo-950/20 transition hover:scale-105 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 md:bottom-6 md:left-5 dark:border-cyan-300/40 dark:bg-slate-900 dark:hover:bg-slate-800";

  return (
    <>
      <button type="button" onClick={installApp} aria-label="Install Brainorax app" title="Install App" className={`${buttonClass} ${className}`}>
        {placement === "nav" ? <><span className="install-nav-glass relative grid h-8 w-8 place-items-center overflow-hidden rounded-[48%] border border-indigo-300/60 bg-indigo-100 text-indigo-700 shadow-sm dark:bg-indigo-950 dark:text-cyan-300"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" /></svg></span><span>App Install</span></> : <>
        <span className={`relative block shrink-0 ${placement === "header" ? "h-6 w-6" : "h-9 w-9"}`}>
          <Image src="/icons/icon-192.png" alt="" width={placement === "header" ? 24 : 36} height={placement === "header" ? 24 : 36} className="h-full w-full rounded-full object-cover" />
          <span aria-hidden="true" className="absolute -bottom-0.5 -right-1 grid h-4 w-4 place-items-center rounded-full border border-white bg-indigo-600 text-[10px] font-black leading-none text-white dark:border-slate-900 dark:bg-cyan-600">↓</span>
        </span>
        <span className={`whitespace-nowrap font-extrabold ${placement === "header" ? "hidden text-[10px] sm:inline" : "text-[11px]"}`}>Install App</span>
        </>}
      </button>
      {placement === "nav" && <style jsx>{`.install-nav-glass::after{content:"";position:absolute;inset:-45%;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.85) 49%,transparent 60%);transform:translateX(-120%);animation:shine 6s ease-in-out infinite;pointer-events:none}@keyframes shine{0%,75%{transform:translateX(-120%)}90%,100%{transform:translateX(120%)}}@media(prefers-reduced-motion:reduce){.install-nav-glass::after{animation:none}}`}</style>}

      {showInstructions && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="install-app-title">
          <section className="w-full max-w-sm rounded-2xl border border-indigo-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="install-app-title" className="font-extrabold text-slate-900 dark:text-white">Install Brainorax</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {isIos
                    ? "In Safari, tap Share, then choose Add to Home Screen."
                    : "Open your browser menu (⋮ or Share) and choose Install app or Add to Home screen."}
                </p>
              </div>
              <button type="button" onClick={() => setShowInstructions(false)} aria-label="Close install instructions" className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">✕</button>
            </div>
            <button type="button" onClick={() => setShowInstructions(false)} className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700">Got it</button>
          </section>
        </div>
      )}
    </>
  );
}
