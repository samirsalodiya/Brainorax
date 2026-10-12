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

export function syncGoogleTranslate(targetCode: string) {
  if (typeof window === "undefined") return;

  // For English and Hinglish: Do NOT invoke Google Translate!
  // Google Translate does not support "hinglish" and forcing "hi" causes pure Devanagari translation of everything.
  // Instead, reset Google Translate to original text ("en") and clear cookies.
  if (targetCode === "en" || targetCode === "hinglish") {
    try {
      const expire = "expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = `googtrans=; ${expire}`;
      document.cookie = "googtrans=/en/en; path=/;";
      if (window.location.hostname) {
        document.cookie = `googtrans=; ${expire} domain=${window.location.hostname};`;
        document.cookie = `googtrans=/en/en; path=/; domain=${window.location.hostname};`;
        const parts = window.location.hostname.split(".");
        if (parts.length > 1) {
          const rootDomain = `.${parts.slice(-2).join(".")}`;
          document.cookie = `googtrans=; ${expire} domain=${rootDomain};`;
          document.cookie = `googtrans=/en/en; path=/; domain=${rootDomain};`;
        }
      }
    } catch {
      // ignore cookie errors
    }

    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      const select = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
      if (select) {
        if (select.value && select.value !== "en") {
          select.value = "en";
          select.dispatchEvent(new Event("change"));
        }
        clearInterval(interval);
      } else if (attempts >= 10) {
        clearInterval(interval);
      }
    }, 200);
    return;
  }

  // Regional languages: hi, mr, gu, bn, ta, te, kn, ur
  const target = targetCode;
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

  // Poll for .goog-te-combo up to 15 times (~3 seconds)
  let attempts = 0;
  const interval = setInterval(() => {
    attempts++;
    const select = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
    if (select) {
      if (select.value !== target) {
        select.value = target;
        select.dispatchEvent(new Event("change"));
      }
      clearInterval(interval);
    } else if (attempts >= 15) {
      clearInterval(interval);
    }
  }, 200);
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
