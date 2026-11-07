"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const MouseFx = dynamic(() => import("@/components/mouse-fx").then((module) => module.MouseFx));
const MobileBottomNav = dynamic(() => import("@/components/mobile-bottom-nav").then((module) => module.MobileBottomNav));
const PwaInstallPrompt = dynamic(() => import("@/components/pwa-install-prompt").then((module) => module.PwaInstallPrompt));
const LoginReminder = dynamic(() => import("@/components/login-reminder").then((module) => module.LoginReminder));
const WhatsAppChannelWidget = dynamic(() => import("@/components/whatsapp-channel-widget").then((module) => module.WhatsAppChannelWidget));
const BrainoraxGuideWidget = dynamic(() => import("@/components/brainorax-guide-widget").then((module) => module.BrainoraxGuideWidget));

/** Keep signup's first view focused on the form; defer unrelated global widgets to other routes. */
export function RouteGlobalWidgets() {
  const pathname = usePathname();
  const isSignup = pathname === "/signup" || pathname?.startsWith("/signup/");
  const isAdmin = pathname?.startsWith("/admin");
  const isDemo = pathname === "/demo";
  const isOffer = pathname === "/offer";
  const isInstitutionWorkspace = pathname === "/school" || pathname?.startsWith("/school/");
  const privateRoots = ["/dashboard", "/assessment", "/report", "/guide", "/wallet", "/pay", "/login", "/signup", "/school"];
  const isPrivate = Boolean(isAdmin || privateRoots.some((root) => pathname === root || pathname?.startsWith(`${root}/`)));

  return (
    <>
      {!isSignup && !isDemo && !isOffer && !isAdmin ? <MouseFx /> : null}
      {!isSignup && !isDemo && !isOffer && !isAdmin ? <MobileBottomNav /> : null}
      {!isSignup && !isDemo && !isOffer ? <PwaInstallPrompt /> : null}
      {pathname?.startsWith("/assessment") ? <LoginReminder /> : null}
      {!isSignup && !isDemo && !isOffer && !isAdmin && !isInstitutionWorkspace ? <WhatsAppChannelWidget /> : null}
      {!isPrivate ? <BrainoraxGuideWidget /> : null}
    </>
  );
}
