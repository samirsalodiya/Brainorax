"use client";

import { createContext, useContext } from "react";
import { DICTIONARY, LanguageCode } from "@/lib/languages";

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

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const value: LanguageContextType = {
    lang: "en",
    setLang: (_code: LanguageCode) => {},
    t: (key) => DICTIONARY.en[key] || key,
  };
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
