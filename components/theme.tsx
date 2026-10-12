"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Mode = "light" | "dark";
const Ctx = createContext<{ mode: Mode; toggle: () => void }>({ mode: "light", toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("aptora_theme") as Mode | null;
      const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initial: Mode = saved === "dark" || saved === "light" ? saved : (systemDark ? "dark" : "light");

      setMode(initial);
      applyTheme(initial);
    } catch {
      // ignore storage access errors
    }
    setMounted(true);
  }, []);

  const applyTheme = (m: Mode) => {
    const isDark = m === "dark";
    if (isDark) {
      document.documentElement.classList.add("dark");
      document.body?.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.body?.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }

    // Dynamic browser status bar color on mobile
    try {
      let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
      if (meta) {
        meta.content = isDark ? "#070b14" : "#ffffff";
      }
    } catch {
      // ignore
    }
  };

  const toggle = () => {
    setMode((prev) => {
      const next = prev === "light" ? "dark" : "light";
      applyTheme(next);
      try {
        localStorage.setItem("aptora_theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <Ctx.Provider value={{ mode, toggle }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() {
  return useContext(Ctx);
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { mode, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? mode === "dark" : false;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={isDark ? "Light Mode" : "Dark Mode"}
      className={`glass-pill w-9 h-9 min-w-[36px] min-h-[36px] rounded-full border border-indigo-200/60 dark:border-indigo-500/40 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-cyan-400 active:scale-90 transition-all flex items-center justify-center cursor-pointer shadow-sm shrink-0 select-none touch-manipulation z-20 ${className}`}
    >
      <span className="text-base select-none leading-none pointer-events-none transition-transform duration-200">
        {isDark ? "☀️" : "🌙"}
      </span>
    </button>
  );
}
