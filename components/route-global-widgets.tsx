"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { InstallAppShortcut } from "@/components/install-app-shortcut";

const MobileBottomNav = dynamic(() => import("@/components/mobile-bottom-nav").then((module) => module.MobileBottomNav));
const LoginReminder = dynamic(() => import("@/components/login-reminder").then((module) => module.LoginReminder));
const BrainoraxGuideWidget = dynamic(() => import("@/components/brainorax-guide-widget").then((module) => module.BrainoraxGuideWidget));

/** Keep signup's first view focused on the form; defer unrelated global widgets to other routes. */
export function RouteGlobalWidgets() {
  const pathname = usePathname();
  const isSignup = pathname === "/signup" || pathname?.startsWith("/signup/");
  const isAdmin = pathname?.startsWith("/admin");
  const isDemo = pathname === "/demo";
  const isOffer = pathname === "/offer";
  const isHome = pathname === "/";
  const privateRoots = ["/dashboard", "/assessment", "/report", "/guide", "/wallet", "/pay", "/login", "/signup", "/school"];
  const isPrivate = Boolean(isAdmin || privateRoots.some((root) => pathname === root || pathname?.startsWith(`${root}/`)));

  return (
    <>
      {!isSignup && !isDemo && !isOffer && !isAdmin ? <MobileBottomNav /> : null}
      {pathname?.startsWith("/assessment") ? <LoginReminder /> : null}
      {!isSignup && !isDemo && !isOffer && !isAdmin ? <InstallAppShortcut className={isHome ? "hidden md:inline-flex" : ""} /> : null}
      {!isPrivate ? <BrainoraxGuideWidget /> : null}
    </>
  );
}
