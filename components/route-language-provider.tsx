"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const LanguageProvider = dynamic(() => import("@/components/language-context").then((module) => module.LanguageProvider));

const routesUsingLanguage = ["/", "/assessment", "/dashboard", "/guide", "/report"];

export function RouteLanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const needsLanguage = routesUsingLanguage.some((route) =>
    route === "/" ? pathname === "/" : pathname === route || pathname?.startsWith(`${route}/`),
  );

  return needsLanguage ? <LanguageProvider>{children}</LanguageProvider> : children;
}
