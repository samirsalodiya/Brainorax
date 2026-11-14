// Keep legacy codes in the type for archived components and stored records;
// English, Hinglish, and Hindi are selectable in the live product.
export type LanguageCode = "en" | "hi" | "hinglish" | "mr" | "gu" | "bn" | "ta" | "te" | "kn" | "ur";

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  { code: "en", name: "Indian English", nativeName: "English (Indian)", flag: "🇮🇳" },
  { code: "hinglish", name: "Hinglish", nativeName: "Hinglish (हिंग्लिश)", flag: "🇮🇳" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
];
