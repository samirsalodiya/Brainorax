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

export function syncGoogleTranslate(targetCode: string) {
  if (typeof window === "undefined") return;
  // The landing page deliberately uses app-managed translations instead of
  // Google's whole-document DOM rewrite, which can freeze its React carousel.
  if (window.location.pathname === "/") return;
  if (pendingTranslationInterval !== null) {
    window.clearInterval(pendingTranslationInterval);
    pendingTranslationInterval = null;
  }
  // Hinglish was previously mapped to English, leaving English-only UI blocks untranslated.
  // Use Google's Hindi translation for the rest of the page; assessment prompts keep their
  // authored Romanized Hinglish copy through their own language-aware rendering.
  const target = targetCode === "hinglish" ? "hi" : targetCode;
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
      // Google Translate rewrites the full document. Re-dispatching `change`
      // when the language is already selected can trigger expensive repeat
      // translation passes and make larger pages unresponsive.
      if (select.value !== target) {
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
    document.documentElement.lang = lang === "hinglish" ? "hi" : lang;
  }, [lang]);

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
