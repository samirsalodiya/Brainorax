"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const CHANNEL_URL = "https://whatsapp.com/channel/0029Vb9BOBW6xCSHeBZ5RK2S";

export function WhatsAppChannelWidget() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;
    setVisible(false);
    fetch("/api/me?view=identity", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (active) setVisible(!data?.user?.schoolId);
      })
      .catch(() => {
        // Fail closed so an institution member is never shown the community link
        // when identity cannot be confirmed.
        if (active) setVisible(false);
      });
    return () => { active = false; };
  }, [pathname]);

  // Keep the Brainorax community link off institution-linked student, teacher,
  // and principal accounts; they should use their own institution workspace.
  if (!visible || pathname?.startsWith("/admin") || pathname?.startsWith("/school/") || pathname === "/school" || pathname === "/signup") return null;

  return (
    <a
      href={CHANNEL_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open Brainorax WhatsApp Channel"
      title="Open Brainorax WhatsApp Channel"
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-3 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-emerald-300/60 bg-emerald-600 p-0 text-white shadow-lg shadow-emerald-950/25 transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 md:bottom-6 md:left-5"
    >
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="currentColor" aria-hidden="true">
        <path d="M16 3.2A12.7 12.7 0 0 0 5.1 22.4L3.4 28.6l6.4-1.7A12.8 12.8 0 1 0 16 3.2Zm0 23.3c-2 0-4-.5-5.7-1.6l-.4-.2-3.8 1 1-3.7-.2-.4A10.4 10.4 0 1 1 16 26.5Zm5.7-7.8c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.1-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6 0-.2-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.2 3.2c.2.2 2.2 3.4 5.3 4.7.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.4Z" />
      </svg>
    </a>
  );
}
