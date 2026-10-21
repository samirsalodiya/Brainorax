"use client";

import { useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { syncGoogleTranslate, useLanguage } from "@/components/language-context";

const DEVANAGARI_CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ng",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "ny",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", व: "v", श: "sh",
  ष: "sh", स: "s", ह: "h",
};

const DEVANAGARI_VOWELS: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo",
  ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au",
};

const DEVANAGARI_MATRAS: Record<string, string> = {
  "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo",
  "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
};

function transliterateHinglish(text: string): string {
  let result = "";
  let hasPendingConsonant = false;

  for (const character of text) {
    if (DEVANAGARI_CONSONANTS[character]) {
      result += DEVANAGARI_CONSONANTS[character] + "a";
      hasPendingConsonant = true;
    } else if (DEVANAGARI_VOWELS[character]) {
      result += DEVANAGARI_VOWELS[character];
      hasPendingConsonant = false;
    } else if (DEVANAGARI_MATRAS[character]) {
      if (hasPendingConsonant) result = result.slice(0, -1);
      result += DEVANAGARI_MATRAS[character];
      hasPendingConsonant = false;
    } else if (character === "्") {
      if (hasPendingConsonant) result = result.slice(0, -1);
      hasPendingConsonant = false;
    } else if (character === "ं" || character === "ँ") {
      result += "n";
      hasPendingConsonant = false;
    } else if (character === "ः") {
      result += "h";
      hasPendingConsonant = false;
    } else if (character === "़" || character === "‍" || character === "‌") {
      // These marks modify pronunciation or layout but have no standalone Latin form.
    } else {
      result += character;
      hasPendingConsonant = false;
    }
  }

  return result;
}

declare global {
  interface Window {
    google?: any;
  }
}

export function GoogleTranslate() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  // The landing page is a large, interactive React tree. Google's full-page
  // DOM rewrite races React updates there and can stall the browser main thread.
  // Its interactive landing-page copy uses the app's dictionary/API translations.
  const translateWholePage = pathname !== "/";
  const initializeGoogleTranslate = useCallback(() => {
    if (window.location.pathname === "/") return;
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
      window.setTimeout(() => syncGoogleTranslate(savedLanguage), 500);
    } catch {
      // The selector can retry initialization when the Google script is ready.
    }
  }, []);

  useEffect(() => {
    if (!translateWholePage) return;
    initializeGoogleTranslate();
  }, [initializeGoogleTranslate, translateWholePage]);

  useEffect(() => {
    if (!translateWholePage) return;
    const language = localStorage.getItem("brainorax_lang_v4") || "en";
    const timer = window.setTimeout(() => syncGoogleTranslate(language), 400);
    return () => window.clearTimeout(timer);
  }, [pathname, translateWholePage]);

  useEffect(() => {
    if (lang !== "hinglish") return;

    const translateNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parent = node.parentElement;
        if (!parent || parent.closest("[translate='no'], .notranslate, #google_translate_element")) return;
        const text = node.textContent || "";
        if (/[\u0900-\u097F]/.test(text)) node.textContent = transliterateHinglish(text);
        return;
      }

      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let textNode: Node | null;
      while ((textNode = walker.nextNode())) translateNode(textNode);
    };

    translateNode(document.body);
    const observer = new MutationObserver((records) => {
      if (lang !== "hinglish") return;
      records.forEach((record) => {
        if (record.type === "characterData") translateNode(record.target);
        else record.addedNodes.forEach(translateNode);
      });
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [pathname, lang]);

  return (
    <>
      {/* Offscreen container for Google Translate element so it initializes properly */}
      {translateWholePage ? <div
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
      /> : null}
      {translateWholePage ? <Script
        id="google-translate-script"
        strategy="afterInteractive"
        src="https://translate.google.com/translate_a/element.js"
        onReady={initializeGoogleTranslate}
      /> : null}
    </>
  );
}
