"use client";

import Image from "next/image";

export function InstallAppShortcut() {
  function openInstallPrompt() {
    window.dispatchEvent(new Event("brainorax:install-app"));
  }

  return (
    <button
      type="button"
      onClick={openInstallPrompt}
      aria-label="Install Brainorax app"
      title="Install Brainorax app"
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-3 z-40 inline-flex h-12 items-center justify-center gap-2 rounded-full border border-indigo-300/70 bg-white px-3 text-indigo-700 shadow-lg shadow-indigo-950/20 transition hover:scale-105 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 md:bottom-6 md:left-5 dark:border-cyan-300/40 dark:bg-slate-900 dark:hover:bg-slate-800"
    >
      <span className="relative block h-9 w-9">
        <Image src="/icons/icon-192.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
        <span aria-hidden="true" className="absolute -bottom-0.5 -right-1 grid h-4 w-4 place-items-center rounded-full border border-white bg-indigo-600 text-[10px] font-black leading-none text-white dark:border-slate-900 dark:bg-cyan-600">↓</span>
      </span>
      <span className="whitespace-nowrap text-[11px] font-extrabold">Install App</span>
    </button>
  );
}
