"use client";

import { useEffect, useState } from "react";

export function DemoWalkthroughVideo() {
  const [startVideo, setStartVideo] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setStartVideo(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!startVideo) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(79,70,229,.4),transparent_42%),linear-gradient(135deg,#111827,#0b1020_58%,#16102b)] px-5 text-center text-white">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-white/25 bg-white/10 text-xl shadow-lg backdrop-blur-sm sm:h-16 sm:w-16 sm:text-2xl" aria-hidden="true">▶</span>
        <p className="mt-3 text-sm font-black sm:text-base">How Brainorax works</p>
        <p className="mt-1 text-xs text-slate-300 sm:text-sm">Video starting…</p>
      </div>
    );
  }

  return (
    <iframe
      className="absolute inset-0 h-full w-full"
      src="https://www.youtube-nocookie.com/embed/lw6PXYACprQ?autoplay=1&mute=1&playsinline=1&rel=0"
      title="How Brainorax works"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
}
