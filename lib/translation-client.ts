export async function waitForTranslationIdle(lang: string, roots: HTMLElement[], timeoutMs = 10000): Promise<void> {
  if (lang === "en" || typeof window === "undefined" || roots.length === 0) return;

  const target = lang === "hinglish" ? "hi" : lang;
  const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
  const startedAt = Date.now();
  let lastMutationAt = startedAt;
  const observers = roots.map((root) => {
    const observer = new MutationObserver(() => { lastMutationAt = Date.now(); });
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return observer;
  });

  await new Promise<void>((resolve) => {
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const selected = !combo || combo.value === target;
      const quiet = Date.now() - lastMutationAt >= 650;
      if ((selected && quiet && elapsed >= 900) || elapsed >= timeoutMs) {
        window.clearInterval(interval);
        observers.forEach((observer) => observer.disconnect());
        resolve();
      }
    }, 100);
  });
}
