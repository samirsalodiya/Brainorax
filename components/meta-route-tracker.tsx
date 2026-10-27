"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackMetaEvent } from "@/lib/meta-pixel";

/** The root pixel records the initial view; this tracks subsequent App Router navigations. */
export function MetaRouteTracker() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    trackMetaEvent("PageView");
  }, [pathname]);

  return null;
}
