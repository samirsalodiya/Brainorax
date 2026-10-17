"use client";

import { useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { syncGoogleTranslate } from "@/components/language-context";

declare global {
  interface Window {
    google?: any;
  }
}

export function GoogleTranslate() {
  const pathname = usePathname();
  const initializeGoogleTranslate = useCallback(() => {
    try {
      const translateElement = window.google?.translate?.TranslateElement;
      const container = document.getElementById("google_translate_element");
      if (!translateElement || !container || container.dataset.initialized === "true") return;

      new translateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,hi,mr,gu,bn,ta,te,kn,ur",
          autoDisplay: false,
        },
        "google_translate_element",
      );
      container.dataset.initialized = "true";

      const savedLanguage = localStorage.getItem("brainorax_lang_v4") || "en";
      window.setTimeout(() => syncGoogleTranslate(savedLanguage, true), 500);
    } catch {
      // The selector can retry initialization when the Google script is ready.
    }
  }, []);

  useEffect(() => {
    initializeGoogleTranslate();
  }, [initializeGoogleTranslate]);

  useEffect(() => {
    const language = localStorage.getItem("brainorax_lang_v4") || "en";
    const timer = window.setTimeout(() => syncGoogleTranslate(language, true), 400);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <>
      {/* Offscreen container for Google Translate element so it initializes properly */}
      <div
        id="google_translate_element"
        style={{
          position: "fixed",
          top: -9999,
          left: -9999,
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: "none",
          zIndex: -1,
        }}
        aria-hidden="true"
      />
      <Script
        id="google-translate-script"
        strategy="afterInteractive"
        src="https://translate.google.com/translate_a/element.js"
        onReady={initializeGoogleTranslate}
      />
    </>
  );
}
