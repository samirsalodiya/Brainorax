export type LanguageCode =
  | "en"
  | "hi"
  | "hinglish"
  | "mr"
  | "gu"
  | "bn"
  | "ta"
  | "te"
  | "kn"
  | "ur";

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  { code: "en", name: "Indian English", nativeName: "English (Indian)", flag: "🇮🇳" },
  { code: "hi", name: "Hindi", nativeName: "हिंदी (Hindi)", flag: "🇮🇳" },
  { code: "hinglish", name: "Hinglish", nativeName: "Hinglish (हिंग्लिश)", flag: "🇮🇳" },
  { code: "mr", name: "Marathi", nativeName: "मराठी (Marathi)", flag: "🇮🇳" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી (Gujarati)", flag: "🇮🇳" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা (Bengali)", flag: "🇮🇳" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ் (Tamil)", flag: "🇮🇳" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు (Telugu)", flag: "🇮🇳" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ (Kannada)", flag: "🇮🇳" },
  { code: "ur", name: "Urdu", nativeName: "اردو (Urdu)", flag: "🇮🇳" },
];
