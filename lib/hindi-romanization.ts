const consonants: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ng", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "ny",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
};
const vowels: Record<string, string> = { अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au" };
const matras: Record<string, string> = { "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au" };

export function romanizeHindi(text: string): string {
  let result = "";
  let pendingConsonant = false;
  for (const character of text) {
    if (consonants[character]) { result += `${consonants[character]}a`; pendingConsonant = true; }
    else if (vowels[character]) { result += vowels[character]; pendingConsonant = false; }
    else if (matras[character]) { if (pendingConsonant) result = result.slice(0, -1); result += matras[character]; pendingConsonant = false; }
    else if (character === "्") { if (pendingConsonant) result = result.slice(0, -1); pendingConsonant = false; }
    else if (character === "ं" || character === "ँ") { result += "n"; pendingConsonant = false; }
    else if (character === "ः") { result += "h"; pendingConsonant = false; }
    else if (character !== "़" && character !== "‍" && character !== "‌") { result += character; pendingConsonant = false; }
  }
  return result;
}
