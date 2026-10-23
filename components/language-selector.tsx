"use client";

import { useLanguage } from "./language-context";
import { SUPPORTED_LANGUAGES, LanguageCode } from "@/lib/languages";

export function LanguageSelector({
  compact = false,
  value,
  onChange,
}: {
  compact?: boolean;
  value?: LanguageCode;
  onChange?: (code: LanguageCode) => void;
}) {
  const { lang } = useLanguage();
  // The website itself stays English. Only callers that explicitly provide a
  // value and callback (the assessment screen) get a question-language picker.
  if (!value || !onChange) return null;

  return (
    <div className="relative inline-block notranslate" translate="no">
      <select
        translate="no"
        value={value || lang}
        onChange={(e) => onChange(e.target.value as LanguageCode)}
        aria-label="Select Language"
        className={`notranslate glass-pill font-extrabold rounded-full border border-indigo-200/60 dark:border-indigo-500/40 text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-cyan-400 transition-all cursor-pointer shadow-sm outline-none bg-white/90 dark:bg-slate-900/95 ${
          compact ? "px-2 py-1 text-[11px] min-w-[72px]" : "px-3 py-1.5 text-xs"
        }`}
      >
        {SUPPORTED_LANGUAGES.map((l) => (
          <option
            key={l.code}
            value={l.code}
            translate="no"
            className="notranslate bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
          >
            {compact ? `${l.flag} ${l.code === "hinglish" ? "HINGLISH" : l.code.slice(0, 2).toUpperCase()}` : `${l.flag} ${l.nativeName}`}
          </option>
        ))}
      </select>
    </div>
  );
}
