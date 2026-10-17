"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARY, LanguageCode, SUPPORTED_LANGUAGES } from "@/lib/languages";

interface LanguageContextType {
  lang: LanguageCode;
  setLang: (code: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
});

let pendingTranslationInterval: number | null = null;

export function syncGoogleTranslate(targetCode: string, force = false) {
  if (typeof window === "undefined") return;
  if (pendingTranslationInterval !== null) {
    window.clearInterval(pendingTranslationInterval);
    pendingTranslationInterval = null;
  }
  // Hinglish uses the English page copy and the assessment's Romanized strings.
  const target = targetCode === "hinglish" ? "en" : targetCode;
  const cookieVal = `/en/${target}`;

  try {
    document.cookie = `googtrans=${cookieVal}; path=/;`;
    if (window.location.hostname) {
      document.cookie = `googtrans=${cookieVal}; path=/; domain=${window.location.hostname};`;
      const parts = window.location.hostname.split(".");
      if (parts.length > 1) {
        document.cookie = `googtrans=${cookieVal}; path=/; domain=.${parts.slice(-2).join(".")};`;
      }
    }
  } catch {
    // ignore cookie errors
  }

  let attempts = 0;
  pendingTranslationInterval = window.setInterval(() => {
    attempts++;
    const select = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
    if (select) {
      if (select.value !== target || force) {
        select.value = target;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      window.clearInterval(pendingTranslationInterval!);
      pendingTranslationInterval = null;
    } else if (attempts >= 60) {
      // Keep retrying longer than script load latency; initialization also reapplies saved choice.
      window.clearInterval(pendingTranslationInterval!);
      pendingTranslationInterval = null;
    }
  }, 250);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("brainorax_lang_v4") as LanguageCode | null;
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        setLangState(saved);
        syncGoogleTranslate(saved);
      } else {
        setLangState("en");
        syncGoogleTranslate("en");
      }
    } catch {
      // ignore
    }
  }, []);

  const setLang = (code: LanguageCode) => {
    setLangState(code);
    try {
      localStorage.setItem("brainorax_lang_v4", code);
    } catch {
      // ignore
    }
    syncGoogleTranslate(code);
  };

  const t = (key: string): string => {
    return DICTIONARY[lang]?.[key] || DICTIONARY.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
