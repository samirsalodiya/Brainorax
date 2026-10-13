"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "./logo";
import { api } from "@/lib/auth-client";
import { ThemeToggle } from "./theme";
import { LanguageSelector } from "./language-selector";
import { useLanguage } from "./language-context";

export function AppShell({
  children,
  name,
  role,
}: {
  children: React.ReactNode;
  name?: string;
  role?: string;
}) {
  const path = usePathname();
  const router = useRouter();
  const { t } = useLanguage();

  const studentLinks = [
    { href: "/dashboard", label: t("nav_dashboard") },
    { href: "/assessment", label: t("nav_assessment") },
    { href: "/report", label: t("nav_report") },
    { href: "/guide", label: t("nav_guide") },
    { href: "/wallet", label: t("nav_wallet") },
  ];

  const links =
    role === "school"
      ? [{ href: "/school/dashboard", label: "School" }]
      : studentLinks;

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <div className="min-h-screen aptora-grid">
      <nav className="sticky top-0 z-40 glass border-b border-indigo-100/60 dark:border-indigo-900/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 sm:px-4 py-2 sm:py-3">
          <Logo size="responsive" href="/dashboard" />
          
          {/* Middle links: Desktop Only (Mobile has bottom dock) */}
          <div className="hidden md:flex items-center gap-1.5 text-sm font-semibold py-1">
            {links.map((l) => {
              const active = path === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs md:text-sm font-bold transition-all ${
                    active
                      ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 text-white shadow-md shadow-indigo-500/20"
                      : "text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div className="hidden sm:block">
              <LanguageSelector />
            </div>
            <div className="sm:hidden">
              <LanguageSelector compact />
            </div>
            <ThemeToggle />
            <button
              onClick={logout}
              className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span translate="no" className="hidden sm:inline notranslate">{name ? `${name.split(" ")[0]} · ` : ""}</span>
              {t("nav_logout")}
            </button>
          </div>
        </div>
      </nav>
      <main className="mx-auto w-full max-w-6xl px-3 sm:px-4 py-3 sm:py-6 md:py-8">{children}</main>
    </div>
  );
}
