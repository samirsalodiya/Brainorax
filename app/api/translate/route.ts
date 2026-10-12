import { NextRequest, NextResponse } from "next/server";

// Server-side in-memory translation cache for instant response
const cache = new Map<string, string>();

async function transliterateToHindi(text: string): Promise<string> {
  try {
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(
      text
    )}&itc=hi-t-i0-und&num=1`;
    const res = await fetch(url);
    if (!res.ok) return text;
    const data = await res.json();
    if (data && data[0] === "SUCCESS" && data[1]?.[0]?.[1]?.[0]) {
      return data[1][0][1][0];
    }
  } catch {
    // fallback below
  }
  return text;
}

async function translateSingle(text: string, targetLang: string): Promise<string> {
  if (!text || !text.trim()) return text;
  if (targetLang === "hinglish") return text;

  const cacheKey = `${targetLang}:${text}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)!;
  }

  // If Hindi requested from Roman Hinglish, convert to pure Devanagari
  if (targetLang === "hi") {
    const devanagari = await transliterateToHindi(text);
    if (devanagari && devanagari !== text) {
      cache.set(cacheKey, devanagari);
      return devanagari;
    }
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

    if (target === "hinglish") {
      return NextResponse.json({ translations: texts });
    }

    const translations = await Promise.all(
      texts.map((t) => translateSingle(t, target))
    );

    return NextResponse.json({ translations });
  } catch (err) {
    console.error("API /api/translate error:", err);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
