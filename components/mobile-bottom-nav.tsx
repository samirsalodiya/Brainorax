"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getGuidePrice } from "@/lib/referral";

export function MobileBottomNav() {
  const pathname = usePathname();

  // Don't show bottom dock in admin panel
  if (pathname?.startsWith("/admin") || pathname === "/signup") return null;

  const tabs = [
    {
      id: "home",
      label: "Home",
      href: "/",
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
          />
        </svg>
      ),
      isActive: pathname === "/",
    },
    {
      id: "test",
      label: "Start Test",
      href: "/assessment",
      badge: "Free",
      isPrimary: true,
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/assessment") || pathname?.startsWith("/signup"),
    },
    {
      id: "book",
      label: "Booklet",
      href: "/guide",
      badge: `₹${getGuidePrice()}`,
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/guide"),
    },
    {
      id: "reviews",
      label: "Reviews",
      href: "/reviews",
      badge: "Reviews",
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/reviews"),
    },
    {
      id: "wallet",
      label: "Wallet",
      href: "/wallet",
      badge: "₹19",
      icon: (active: boolean) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "2" : "1.8"}
          className="w-5 h-5 transition-transform group-active:scale-90"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
          />
        </svg>
      ),
      isActive: pathname?.startsWith("/wallet"),
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom App Navigation"
      className="mobile-bottom-dock fixed bottom-0 inset-x-0 z-[9999] md:hidden bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-2xl border-t border-slate-200/80 dark:border-indigo-950 shadow-[0_-8px_25px_rgba(0,0,0,0.12)] px-2 pt-1 pb-[max(0.4rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 items-center justify-around w-full max-w-md mx-auto">
        {tabs.map((tab) => {
          const active = tab.isActive;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`group relative flex flex-col items-center justify-center py-1 transition-all rounded-xl select-none ${
                active
                  ? "text-indigo-600 dark:text-cyan-400 font-extrabold"
                  : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-cyan-400 font-medium"
              }`}
            >
              {/* Micro-badge */}
              {tab.badge && (
                <span
                  className={`absolute -top-1.5 right-1 z-10 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tight shadow leading-none ring-1 ring-white dark:ring-slate-900 ${
                    tab.id === "test" || tab.id === "reviews"
                      ? "bg-amber-400 text-slate-950"
                      : tab.id === "book"
                      ? "bg-emerald-500 text-white"
                      : "bg-rose-500 text-white"
                  }`}
                >
                  {tab.badge}
                </span>
              )}

              {/* Icon Container with prominent styling */}
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  tab.id === "test"
                    ? active
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/40 scale-105"
                      : "bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shadow-sm"
                    : active
                    ? "bg-indigo-50 dark:bg-cyan-950/70 text-indigo-700 dark:text-cyan-300 shadow-sm"
                    : "group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50"
                }`}
              >
                {tab.icon(active)}
              </div>

              {/* Tab Title */}
              <span className={`text-[10px] tracking-tight mt-0.5 leading-none font-bold ${
                active ? "text-indigo-600 dark:text-cyan-400" : "text-slate-600 dark:text-slate-400"
              }`}>
                {tab.label}
              </span>

              {/* Active Indicator Dot */}
              {active && tab.id !== "test" && (
                <span className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-cyan-400 animate-pulse" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
