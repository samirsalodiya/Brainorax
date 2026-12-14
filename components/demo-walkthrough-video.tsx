"use client";

import { useState } from "react";
import Image from "next/image";

export function DemoWalkthroughVideo() {
  const [startVideo, setStartVideo] = useState(false);

  if (!startVideo) {
    return (
      <button
        type="button"
        onClick={() => setStartVideo(true)}
        aria-label="Play the Brainorax introduction video with sound"
        className="group absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-slate-950 text-center text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-cyan-300"
      >
        <Image
          src="https://img.youtube.com/vi/lw6PXYACprQ/hqdefault.jpg"
          alt="Brainorax introduction video thumbnail" width={480} height={360} unoptimized
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.02] group-hover:opacity-75"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-slate-950/20" aria-hidden="true" />
        <span className="relative grid h-16 w-16 place-items-center rounded-full border border-white/60 bg-indigo-600/95 pl-1 text-2xl shadow-xl transition group-hover:scale-110 sm:h-[4.5rem] sm:w-[4.5rem] sm:text-3xl" aria-hidden="true">▶</span>
        <span className="relative mt-4 text-sm font-black sm:text-base">How Brainorax works</span>
        <span className="relative mt-1 text-xs text-slate-100 sm:text-sm">Click to play with sound</span>
      </button>
    );
  }

  return (
    <iframe
      className="absolute inset-0 h-full w-full"
      src="https://www.youtube-nocookie.com/embed/lw6PXYACprQ?autoplay=1&mute=0&playsinline=1&rel=0"
      title="How Brainorax works"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
}
