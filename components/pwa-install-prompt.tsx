"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showWidget, setShowWidget] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    // Already installed as app — don't show
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandaloneMode) {
      setIsStandalone(true);
      return;
    }

    // Don't show if dismissed within 24 hrs
    const dismissedAt = localStorage.getItem("brainorax_pwa_dismissed");
    if (dismissedAt) {
      const diffHours = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
      if (diffHours < 24) return;
    }

    // Detect iOS
    const ua = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(isIosDevice);

    // Android / Chrome — capture install event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setTimeout(() => setShowWidget(true), 3000);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // iOS — show widget after 3 seconds on mobile
    if (isIosDevice && !isStandaloneMode) {
      setTimeout(() => setShowWidget(true), 3000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIos) {
      setShowIosGuide(true);
      setExpanded(false);
      return;
    }
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setShowWidget(false);
      setExpanded(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowWidget(false);
    setExpanded(false);
    try {
      localStorage.setItem("brainorax_pwa_dismissed", Date.now().toString());
    } catch { /* ignore */ }
  };

  if (isStandalone || !showWidget) return null;

  return (
    <>
      {/* ── Floating Widget ─────────────────────────────────── */}
      <div className="fixed bottom-20 right-3 z-50 md:hidden flex flex-col items-end gap-2">

        {/* Expanded Mini Card */}
        {expanded && (
          <div
            className="glass rounded-2xl p-3 border border-indigo-500/40 shadow-2xl bg-white/95 dark:bg-[#0c1222]/95 backdrop-blur-2xl w-52 animate-in slide-in-from-bottom-2 fade-in duration-200"
            style={{ animation: "slideUpFade 0.2s ease-out" }}
          >
            {/* Header row */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl overflow-hidden border border-indigo-400/40 shrink-0">
                  <Image src="/icons/icon-192.png" alt="Brainorax" width={32} height={32} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-[11px] font-black text-slate-900 dark:text-white leading-none font-heading">Brainorax</p>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-none mt-0.5">Free · 0 MB</p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-[10px] cursor-pointer"
                aria-label="Dismiss"
              >✕</button>
            </div>

            <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed mb-2.5">
              {isIos ? "Safari se Home Screen pe add karein — 1 tap access!" : "Phone par install karein — instant 1-tap access!"}
            </p>

            <button
              onClick={handleInstallClick}
              className="w-full btn-primary py-2 text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer rounded-xl shadow-md"
            >
              <span>📲</span>
              <span>{isIos ? "Add to Home Screen" : "Install App"}</span>
            </button>
          </div>
        )}

        {/* Floating Icon Widget Button */}
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-label="Install Brainorax App"
          className="relative w-14 h-14 rounded-2xl shadow-2xl overflow-hidden border-2 border-indigo-500/60 cursor-pointer transition-transform duration-200 active:scale-95"
          style={{
            background: "linear-gradient(135deg, #1e1b4b 0%, #0c4a6e 100%)",
            boxShadow: "0 8px 32px -4px rgba(79,70,229,0.5)",
          }}
        >
          {/* Pulsing ring */}
          <span
            className="absolute inset-0 rounded-2xl border-2 border-cyan-400/60 animate-ping"
            style={{ animationDuration: "2s" }}
          />
          {/* App icon */}
          <Image
            src="/icons/icon-192.png"
            alt="Install Brainorax"
            width={56}
            height={56}
            className="w-full h-full object-cover"
          />
          {/* Install badge */}
          <span
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center"
            style={{ fontSize: "9px", fontWeight: 900, color: "white", lineHeight: 1 }}
          >
            ↓
          </span>
        </button>
      </div>

      {/* iOS Safari Guide Modal */}
      {showIosGuide && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end justify-center p-4 md:hidden">
          <div className="w-full max-w-sm glass rounded-3xl p-6 bg-white dark:bg-slate-900 border border-indigo-500/40 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl overflow-hidden border border-indigo-300/40">
                  <Image src="/icons/icon-192.png" alt="Brainorax" width={40} height={40} className="w-full h-full object-cover" />
                </div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white font-heading">
                  iPhone par Install Karein
                </h3>
              </div>
              <button
                onClick={() => setShowIosGuide(false)}
                className="text-slate-400 hover:text-white text-sm cursor-pointer"
              >✕</button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <p>Safari browser ke <strong>bottom mein Share ⎋</strong> button par tap karein</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <p>Scroll karein aur <strong>&quot;Add to Home Screen&quot; ➕</strong> par tap karein</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">✓</span>
                <p>Brainorax app aapke Home Screen par aa jayega — bilkul native app jaisa!</p>
              </div>
            </div>

            <button
              onClick={() => setShowIosGuide(false)}
              className="w-full btn-primary py-2.5 text-xs font-bold cursor-pointer"
            >
              Samajh Gaya 👍
            </button>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
