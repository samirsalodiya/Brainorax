"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const MouseFx = dynamic(() => import("@/components/mouse-fx").then((module) => module.MouseFx));
const MobileBottomNav = dynamic(() => import("@/components/mobile-bottom-nav").then((module) => module.MobileBottomNav));
const PwaInstallPrompt = dynamic(() => import("@/components/pwa-install-prompt").then((module) => module.PwaInstallPrompt));
const LoginReminder = dynamic(() => import("@/components/login-reminder").then((module) => module.LoginReminder));
const WhatsAppChannelWidget = dynamic(() => import("@/components/whatsapp-channel-widget").then((module) => module.WhatsAppChannelWidget));

/** Keep signup's first view focused on the form; defer unrelated global widgets to other routes. */
export function RouteGlobalWidgets() {
  const pathname = usePathname();
  const isSignup = pathname === "/signup" || pathname?.startsWith("/signup/");
  const isAdmin = pathname?.startsWith("/admin");
  const isDemo = pathname === "/demo";
  const isOffer = pathname === "/offer";

  if (isSignup || isDemo || isOffer) return null;

  return (
    <>
      {!isAdmin ? <MouseFx /> : null}
      {!isAdmin ? <MobileBottomNav /> : null}
      <PwaInstallPrompt />
      {pathname?.startsWith("/assessment") ? <LoginReminder /> : null}
      {!isAdmin ? <WhatsAppChannelWidget /> : null}
    </>
  );
}
