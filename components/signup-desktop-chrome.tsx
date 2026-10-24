"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const SiteNav = dynamic(() => import("@/components/site-nav").then((module) => module.SiteNav));
const SiteFooter = dynamic(() => import("@/components/site-footer").then((module) => module.SiteFooter));

function useDesktopViewport() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 640px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

/** Keep desktop navigation available without downloading it for ad traffic on phones. */
export function SignupDesktopNav() {
  const isDesktop = useDesktopViewport();
  return isDesktop ? <SiteNav /> : null;
}

export function SignupDesktopFooter() {
  const isDesktop = useDesktopViewport();
  return isDesktop ? <SiteFooter /> : null;
}
