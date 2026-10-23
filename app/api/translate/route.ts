import { NextRequest, NextResponse } from "next/server";

// Server-side in-memory translation cache for instant response
const cache = new Map<string, string>();

const DEVANAGARI_CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ng", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "ny",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
};
const DEVANAGARI_VOWELS: Record<string, string> = { अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au" };
const DEVANAGARI_MATRAS: Record<string, string> = { "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au" };

function romanizeHindi(text: string): string {
  let result = "";
  let pendingConsonant = false;
  for (const character of text) {
    if (DEVANAGARI_CONSONANTS[character]) {
      result += `${DEVANAGARI_CONSONANTS[character]}a`;
      pendingConsonant = true;
    } else if (DEVANAGARI_VOWELS[character]) {
      result += DEVANAGARI_VOWELS[character];
      pendingConsonant = false;
    } else if (DEVANAGARI_MATRAS[character]) {
      if (pendingConsonant) result = result.slice(0, -1);
      result += DEVANAGARI_MATRAS[character];
      pendingConsonant = false;
    } else if (character === "्") {
      if (pendingConsonant) result = result.slice(0, -1);
      pendingConsonant = false;
    } else if (character === "ं" || character === "ँ") {
      result += "n";
      pendingConsonant = false;
    } else if (character === "ः") {
      result += "h";
      pendingConsonant = false;
    } else if (character === "़" || character === "‍" || character === "‌") {
      continue;
    } else {
      result += character;
      pendingConsonant = false;
    }
  }
  return result;
}

async function translateSingle(text: string, targetLang: string): Promise<string> {
  if (!text || !text.trim()) return text;
  const cacheKey = `${targetLang}:${text}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)!;
  }

  if (targetLang === "hinglish") {
    const hindi = await translateSingle(text, "hi");
    const hinglish = romanizeHindi(hindi);
    cache.set(cacheKey, hinglish);
    return hinglish;
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
      targetLang
    )}&dt=t&q=${encodeURIComponent(text)}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      next: { revalidate: 86400 },
    });

    if (!res.ok) return text;
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translated = data[0].map((item: any) => item[0]).join("");
      if (translated) {
        cache.set(cacheKey, translated);
        return translated;
      }
    }
    return text;
  } catch (err) {
    console.error("Translate error:", err);
    return text;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { texts, target } = body as { texts: string[]; target: string };

    if (!Array.isArray(texts) || !target) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const translations = await Promise.all(
      texts.map((t) => translateSingle(t, target))
    );

    const allUnchanged = translations.every((translated, index) =>
      translated.trim().toLocaleLowerCase() === texts[index].trim().toLocaleLowerCase(),
    );
    const containsRomanizedHindi = texts.some((text) =>
      /\b(aapko|aap|kya|kaise|hai|hain|mein|karunga|karenge|chununga|kyunki|hoga|hoon)\b/i.test(text),
    );

    return NextResponse.json({ translations, translationFailed: allUnchanged && containsRomanizedHindi });
  } catch (err) {
    console.error("API /api/translate error:", err);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
