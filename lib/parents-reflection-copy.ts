export function parentThemePrompt(themeTitle: string) {
  return `Reflect on “${themeTitle}” in your family’s day-to-day life. What currently helps your child feel supported, and what is one small thing you could try together?`;
}

export function parentAnswerPrompt(themeTitle: string, response: string) {
  return `You selected “${response}” for ${themeTitle}. In what situation does this approach help, and what might you adjust to fit your child’s needs?`;
}

export function parentThemePromptHinglish(themeTitle: string) {
  return `Family mein “${themeTitle}” ke baare mein sochiye. Aapke bachche ko support feel karne mein kya help karta hai? Aap dono milkar ek chhoti si kaunsi cheez try kar sakte hain?`;
}

export function parentAnswerPromptHinglish(themeTitle: string, response: string) {
  return `Aapne “${response}” wala answer ${themeTitle} ke liye chuna. Aapke hisaab se yeh tareeka kab kaam aata hai? Bachche ki zaroorat ke hisaab se ismein kya chhota change kar sakte hain?`;
}
