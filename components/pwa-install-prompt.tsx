"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    // Check if already in standalone app mode
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandaloneMode) {
      setIsStandalone(true);
      return;
    }

    // Check if user previously dismissed today
    const dismissedAt = localStorage.getItem("brainorax_pwa_dismissed");
    if (dismissedAt) {
      const diffHours = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
      if (diffHours < 24) {
        return; // Don't show within 24 hours of dismiss
      }
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIos(isIosDevice);

    // Capture Android / Chrome beforeinstallprompt event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Reveal banner after brief 2-second delay for smooth entry
      setTimeout(() => setShowPrompt(true), 2000);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // For iOS, show after 3 seconds if on mobile
    if (isIosDevice && !isStandaloneMode) {
      setTimeout(() => setShowPrompt(true), 3000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIos) {
      setShowIosGuide(true);
      return;
    }

    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setShowPrompt(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    try {
      localStorage.setItem("brainorax_pwa_dismissed", Date.now().toString());
    } catch {
      // ignore
    }
  };

  if (isStandalone || !showPrompt) return null;

  return (
    <div
      aria-label="Install Brainorax App Banner"
      className="pwa-install-banner fixed bottom-[4.5rem] inset-x-2.5 z-40 md:hidden max-w-[calc(100vw-1.25rem)] mx-auto"
    >
      <div className="glass rounded-2xl p-2.5 sm:p-3 border border-indigo-500/40 shadow-xl bg-white/95 dark:bg-[#0c1222]/95 backdrop-blur-2xl flex items-center justify-between gap-2.5">
        {/* App Icon */}
        <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 shadow-sm border border-indigo-400/40 bg-gradient-to-tr from-indigo-900 to-cyan-700 flex items-center justify-center">
          <Image
            src="/icons/icon-192.png"
            alt="Brainorax App"
            width={40}
            height={40}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Text Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h4 className="text-[11.5px] font-black text-slate-900 dark:text-white truncate font-heading">
              Brainorax App
            </h4>
            <span className="px-1.5 py-0.2 rounded-full text-[8.5px] font-extrabold bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
              0 MB
            </span>
          </div>
          <p className="text-[10.5px] text-slate-600 dark:text-slate-300 truncate">
            {isIos ? "Add to Home Screen for 1-Tap Access" : "Install on Phone • Instant Access"}
          </p>
        </div>

        {/* Action Button & Dismiss */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleInstallClick}
            className="btn-primary px-3 py-1.5 text-[11px] font-black shadow-sm flex items-center gap-1 cursor-pointer"
          >
            <span>📲</span>
            <span>{isIos ? "Add" : "Install"}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss App Install Banner"
            className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* iOS Safari 2-Step Guide Modal Sheet */}
      {showIosGuide && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-4">
          <div className="w-full max-w-sm glass rounded-3xl p-6 bg-white dark:bg-slate-900 border border-indigo-500/40 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white font-heading">
                iPhone par Brainorax App Kaise Add Karein:
              </h3>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-cyan-400 font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <p>
                  Safari browser ke bottom me <strong>Share button</strong> (⎋ box with arrow) par tap karein.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-cyan-400 font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <p>
                  Menu ko scroll karein aur <strong>&quot;Add to Home Screen&quot; ➕</strong> par tap karein.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full btn-primary py-2 text-xs font-bold"
            >
              Samajh Gaya 👍
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
