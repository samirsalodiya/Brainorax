"use client";

import { createContext, useContext, useEffect } from "react";

type Mode = "light" | "dark";
const Ctx = createContext<{ mode: Mode; toggle: () => void }>({ mode: "light", toggle: () => {} });

function applyTheme(mode: Mode) {
  document.documentElement.classList.remove("dark");
  document.body?.classList.remove("dark");
  document.documentElement.setAttribute("data-theme", mode);
  document.documentElement.style.colorScheme = "light";

  try {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta instanceof HTMLMetaElement) meta.content = "#ffffff";
  } catch {
    // Ignore browser metadata access errors.
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    applyTheme("light");
    try { localStorage.removeItem("aptora_theme"); } catch { /* Storage can be disabled. */ }
  }, []);

  return (
    <Ctx.Provider value={{ mode: "light", toggle: () => applyTheme("light") }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  return useContext(Ctx);
}

export function ThemeToggle() {
  return null;
}
