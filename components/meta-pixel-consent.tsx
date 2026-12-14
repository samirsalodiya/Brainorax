 "use client";

import { useSyncExternalStore } from "react";

const CONSENT_KEY = "brainorax_analytics_consent";
type Consent = "unset" | "accepted" | "rejected";

function getConsent(): Consent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "rejected" ? value : "unset";
  } catch {
    return "unset";
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("brainorax:privacy-choice", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("brainorax:privacy-choice", callback);
    window.removeEventListener("storage", callback);
  };
}

function saveConsent(consent: Exclude<Consent, "unset">) {
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    // The analytics script fails closed if the choice cannot be saved.
  }
  window.dispatchEvent(new Event("brainorax:privacy-choice"));
}

function reopenSettings() {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    // The privacy choices remain available for this session.
  }
  window.dispatchEvent(new Event("brainorax:privacy-choice"));
}

export function MetaPixelConsent() {
  const consent = useSyncExternalStore(subscribe, getConsent, () => "unset");

  if (consent === "unset") {
    return (
      <aside
        aria-label="Analytics privacy choices"
        className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:inset-x-auto sm:bottom-5 sm:right-5"
      >
        <p className="text-sm font-semibold">Your privacy choices</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Allow optional analytics, or keep them off. You can change this any time in Privacy settings.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white" onClick={() => saveConsent("accepted")}>
            Allow analytics
          </button>
          <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium dark:border-slate-600" onClick={() => saveConsent("rejected")}>
            Keep analytics off
          </button>
          <a className="px-2 py-2 text-sm underline" href="/privacy">Privacy policy</a>
        </div>
      </aside>
    );
  }

  return (
    <button
      aria-label="Open privacy settings"
      className="fixed bottom-3 right-3 z-[99] rounded-full border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:bottom-5 sm:right-5"
      onClick={reopenSettings}
    >
      Privacy settings
    </button>
  );
}
