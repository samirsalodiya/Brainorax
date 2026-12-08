export function parentThemePrompt(themeTitle: string) {
  return `Reflect on “${themeTitle}” in your family’s day-to-day life. What currently helps your child feel supported, and what is one small thing you could try together?`;
}

export function parentAnswerPrompt(themeTitle: string, response: string) {
  return `You selected “${response}” for ${themeTitle}. In what situation does this approach help, and what might you adjust to fit your child’s needs?`;
}
