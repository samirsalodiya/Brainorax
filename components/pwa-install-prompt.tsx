"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type WidgetState = "hidden" | "tab" | "expanded";

export function PwaInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [widgetState, setWidgetState] = useState<WidgetState>("hidden");
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [showManualInstall, setShowManualInstall] = useState(false);

  useEffect(() => {
    // Already running as installed PWA — don't show
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandaloneMode) {
      setIsStandalone(true);
      return;
    }

    // Restore saved state (tab or hidden — never fully gone unless installed)
    const savedState = localStorage.getItem("brainorax_pwa_state") as WidgetState | null;
    // Default to "tab" after first dismiss, "expanded" on first visit
    const ua = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(isIosDevice);

    // Android/Chrome: capture install event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setTimeout(() => {
        // Show as tab if previously dismissed, else expanded
        setWidgetState(savedState === "tab" ? "tab" : "expanded");
      }, 2500);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // iOS: show after delay
    if (isIosDevice) {
      setTimeout(() => {
        setWidgetState(savedState === "tab" ? "tab" : "expanded");
      }, 3000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (isIos) {
      setShowIosGuide(true);
      return;
    }
    if (!deferredPrompt) {
      setShowManualInstall(true);
      return;
    }
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      // Mark as installed — widget fully hides
      localStorage.setItem("brainorax_pwa_state", "installed");
      setWidgetState("hidden");
    }
    setDeferredPrompt(null);
  };

  useEffect(() => {
    const requestInstall = () => { void handleInstall(); };
    window.addEventListener("brainorax:install-app", requestInstall);
    return () => window.removeEventListener("brainorax:install-app", requestInstall);
  }, [deferredPrompt, isIos]);

  // X click → collapse to right-side tab (never fully disappear)
  const handleCollapse = () => {
    setWidgetState("tab");
    localStorage.setItem("brainorax_pwa_state", "tab");
  };

  // Tab click → expand back
  const handleExpand = () => {
    setWidgetState("expanded");
  };

  if (pathname === "/signup" || isStandalone || widgetState === "hidden") return null;

  return (
    <>
      {/* ── RIGHT-SIDE STICKY TAB (collapsed state) ─────── */}
      {widgetState === "tab" && (
        <button
          onClick={handleExpand}
          aria-label="Open Brainorax Install Widget"
          className="fixed right-0 top-1/2 -translate-y-1/2 z-50 md:hidden flex flex-col items-center justify-center gap-1 cursor-pointer"
          style={{
            background: "linear-gradient(180deg, #4f46e5 0%, #0c4a6e 100%)",
            borderRadius: "12px 0 0 12px",
            padding: "10px 6px",
            boxShadow: "-4px 4px 20px rgba(79,70,229,0.5)",
            border: "1px solid rgba(99,102,241,0.6)",
            borderRight: "none",
          }}
        >
          {/* App icon */}
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/20 shrink-0">
            <Image
              src="/icons/icon-192.png"
              alt="Brainorax"
              width={36}
              height={36}
              className="w-full h-full object-cover"
            />
          </div>
          {/* Vertical "Install" text */}
          <span
            style={{
              fontSize: "8px",
              fontWeight: 900,
              color: "white",
              letterSpacing: "0.08em",
              writingMode: "vertical-rl",
              textOrientation: "mixed",
              transform: "rotate(180deg)",
              marginTop: "4px",
              textTransform: "uppercase",
              lineHeight: 1,
            }}
          >
            Install
          </span>
          {/* Arrow indicator */}
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.7)", marginTop: "2px" }}>
            ◀
          </span>
        </button>
      )}

      {/* ── EXPANDED MINI CARD (expanded state) ─────────── */}
      {widgetState === "expanded" && (
        <div
          className="fixed bottom-[4.5rem] right-2.5 z-50 md:hidden"
          style={{ animation: "slideInRight 0.25s ease-out" }}
        >
          <div
            className="rounded-2xl border border-indigo-500/50 shadow-2xl backdrop-blur-2xl overflow-hidden"
            style={{
              background: "rgba(10, 14, 30, 0.95)",
              width: "220px",
              boxShadow: "0 16px 48px -8px rgba(79,70,229,0.6)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-3 pt-3 pb-2"
              style={{ borderBottom: "1px solid rgba(99,102,241,0.25)" }}
            >
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl overflow-hidden border border-indigo-400/40 shrink-0">
                  <Image
                    src="/icons/icon-192.png"
                    alt="Brainorax"
                    width={36}
                    height={36}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: 900,
                      color: "white",
                      lineHeight: 1,
                      fontFamily: "var(--font-heading, sans-serif)",
                    }}
                  >
                    Brainorax
                  </p>
                  <p style={{ fontSize: "9px", color: "rgba(148,163,184,1)", marginTop: "2px" }}>
                    Free App · 0 MB
                  </p>
                </div>
              </div>
              {/* X → collapse to tab */}
              <button
                onClick={handleCollapse}
                aria-label="Minimize widget"
                className="cursor-pointer"
                style={{
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: "rgba(99,102,241,0.2)",
                  border: "1px solid rgba(99,102,241,0.4)",
                  color: "rgba(148,163,184,1)",
                  fontSize: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="px-3 py-2.5 space-y-2.5">
              <p style={{ fontSize: "10px", color: "rgba(148,163,184,1)", lineHeight: 1.5 }}>
                {isIos
                  ? "Safari se Home Screen pe add karo — 1 tap access!"
                  : "Phone par install karo — App jaisi feel, instant access!"}
              </p>

              {/* Features */}
              <div className="space-y-1">
                {[
                  "✓ Login karo — Dashboard seedha khule",
                  "✓ Offline bhi kaam kare",
                  "✓ 0 MB storage use",
                ].map((f) => (
                  <p key={f} style={{ fontSize: "9.5px", color: "rgba(167,243,208,1)", fontWeight: 700 }}>
                    {f}
                  </p>
                ))}
              </div>

              {/* Install button */}
              <button
                onClick={handleInstall}
                className="w-full cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
                  borderRadius: "10px",
                  padding: "8px",
                  fontSize: "11px",
                  fontWeight: 900,
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  boxShadow: "0 4px 12px rgba(79,70,229,0.4)",
                }}
              >
                <span>📲</span>
                <span>{isIos ? "Add to Home Screen" : "Install App Free"}</span>
              </button>

              {/* Minimize hint */}
              <p
                style={{
                  fontSize: "8.5px",
                  color: "rgba(100,116,139,1)",
                  textAlign: "center",
                  lineHeight: 1.4,
                }}
              >
                ✕ dabao — side tab ban jaata hai, kabhi nahi jaata
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── DESKTOP Install Widget (bottom-right, small) ── */}
      {widgetState === "expanded" && (
        <div
          className="fixed bottom-6 right-6 z-50 hidden md:flex items-center gap-3 rounded-2xl border border-indigo-500/40 shadow-2xl px-4 py-3 cursor-pointer"
          style={{
            background: "rgba(10, 14, 30, 0.95)",
            backdropFilter: "blur(20px)",
            animation: "slideInRight 0.25s ease-out",
            maxWidth: "280px",
          }}
          onClick={handleInstall}
        >
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-indigo-400/40 shrink-0">
            <Image src="/icons/icon-192.png" alt="Brainorax" width={40} height={40} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p style={{ fontSize: "12px", fontWeight: 900, color: "white", lineHeight: 1 }}>
              Brainorax App Install Karein
            </p>
            <p style={{ fontSize: "10px", color: "rgba(148,163,184,1)", marginTop: "3px" }}>
              Desktop pe 1-click access · Free
            </p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); handleCollapse(); }}
            style={{ fontSize: "11px", color: "rgba(100,116,139,1)", cursor: "pointer" }}
          >✕</button>
        </div>
      )}

      {/* ── iOS Guide Modal ─────────────────────────────── */}
      {showIosGuide && (
        <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-end justify-center p-4">
          <div
            className="w-full max-w-sm rounded-3xl p-6 space-y-4 shadow-2xl border border-indigo-500/40"
            style={{ background: "rgba(10,14,30,0.98)" }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl overflow-hidden border border-indigo-400/40">
                  <Image src="/icons/icon-192.png" alt="Brainorax" width={44} height={44} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 style={{ fontSize: "14px", fontWeight: 900, color: "white" }}>
                    iPhone par Install Karein
                  </h3>
                  <p style={{ fontSize: "10px", color: "rgba(148,163,184,1)" }}>Seedha Home Screen pe</p>
                </div>
              </div>
              <button onClick={() => setShowIosGuide(false)} style={{ color: "rgba(100,116,139,1)", fontSize: "14px", cursor: "pointer" }}>✕</button>
            </div>

            <div className="space-y-3">
              {[
                { n: "1", text: "Safari browser ke bottom mein Share ⎋ button tap karo" },
                { n: "2", text: 'Scroll karo aur "Add to Home Screen" ➕ par tap karo' },
                { n: "✓", text: "Brainorax app add ho jayega — login karo, dashboard seedha khulega!", green: true },
              ].map((s) => (
                <div key={s.n} className="flex items-start gap-3">
                  <span
                    style={{
                      width: "24px", height: "24px", borderRadius: "50%",
                      background: s.green ? "#16a34a" : "#4f46e5",
                      color: "white", fontSize: "11px", fontWeight: 900,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >{s.n}</span>
                  <p style={{ fontSize: "12px", color: s.green ? "rgba(167,243,208,1)" : "rgba(203,213,225,1)", lineHeight: 1.5 }}>
                    {s.text}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowIosGuide(false)}
              style={{
                width: "100%", background: "linear-gradient(135deg,#4f46e5,#06b6d4)",
                borderRadius: "12px", padding: "10px",
                fontSize: "13px", fontWeight: 900, color: "white", cursor: "pointer",
              }}
            >
              Samajh Gaya 👍
            </button>
          </div>
        </div>
      )}

      {showManualInstall && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="manual-install-title">
          <section className="w-full max-w-sm rounded-2xl border border-indigo-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-950 dark:text-white">
            <div className="flex items-start justify-between gap-3"><div><h2 id="manual-install-title" className="font-extrabold">Install Brainorax</h2><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">You can keep using Brainorax in your browser. To add a shortcut, open the browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>.</p></div><button type="button" onClick={() => setShowManualInstall(false)} aria-label="Close install instructions" className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">✕</button></div>
            <button type="button" onClick={() => setShowManualInstall(false)} className="btn-primary mt-4 w-full py-2.5 text-sm font-bold">Got it</button>
          </section>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </>
  );
}
