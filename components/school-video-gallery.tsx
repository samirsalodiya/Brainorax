"use client";

import { useEffect, useState } from "react";

const VIDEOS = [
  "4e77f4449a7d49d082cbade73805a1a5",
  "6ae633a33826487f8fb299ddabc31541",
  "e259d12882e44647a8f0a4a38963587f",
  "0902f33b699d4a4ea8bd02bcd9a0de56",
  "ebb3d7e1f1024cb1825799e7e1ce0a1e",
  "4b5b80f43a524e0b9089a0760433650d",
  "4b345462516345aebd40bd615d04dd0d",
  "967a94851cde4093b8f275283f23294c",
  "1119b6f1d60a4cb39d6fd84d8eb17918",
  "fe2a724f99654a8e8bde72e4b84c066f",
];

export function SchoolVideoGallery() {
  const [selected, setSelected] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  useEffect(() => {
    let active = true;
    fetch("/api/school/loom-thumbnails").then((response) => response.ok ? response.json() : null).then((data) => {
      if (!active || !Array.isArray(data?.thumbnails)) return;
      setThumbnails(Object.fromEntries(data.thumbnails.flatMap((item: { id?: string; url?: string | null }) =>
        item.id && item.url ? [[item.id, item.url]] : [],
      )));
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  const selectVideo = (index: number) => {
    setSelected(index);
    setAutoplay(true);
    setReloadKey((key) => key + 1);
  };
  const videoId = VIDEOS[selected];
  const embedUrl = `https://www.loom.com/embed/${videoId}?hide_owner=true&hide_title=true&hideEmbedTopBar=true&autoplay=${autoplay ? 1 : 0}`;

  return <section aria-label="Institution video library" className="mx-auto mt-5 w-full max-w-4xl text-left">
    <div className="overflow-hidden rounded-3xl border border-indigo-200/80 bg-slate-950 shadow-xl shadow-indigo-950/10 dark:border-slate-700">
      <div className="aspect-video w-full bg-slate-950">
        <iframe key={`${videoId}-${reloadKey}`} src={embedUrl} title={`Brainorax institution walkthrough video ${selected + 1}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="eager" className="h-full w-full border-0" />
      </div>
    </div>
    <div className="mt-3 flex items-center justify-between gap-3 px-1">
      <div><p className="text-sm font-black text-slate-900 dark:text-white">Explore the institution walkthroughs</p><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Choose a video to play it here · {selected + 1} of {VIDEOS.length}</p></div>
      <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-indigo-700 dark:bg-cyan-400/10 dark:text-cyan-200">10 videos</span>
    </div>
    <div className="mt-3 flex snap-x gap-2 overflow-x-auto overscroll-x-contain px-1 pb-3" aria-label="Choose a walkthrough video">
      {VIDEOS.map((id, index) => {
        const active = selected === index;
        const thumbnail = thumbnails[id];
        return <button key={id} type="button" onClick={() => selectVideo(index)} aria-pressed={active} aria-label={`Select and play walkthrough video ${index + 1}`} className={`group w-[min(31vw,8.25rem)] shrink-0 snap-start overflow-hidden rounded-xl border text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${active ? "border-indigo-500 ring-2 ring-indigo-200 dark:border-cyan-400 dark:ring-cyan-900" : "border-slate-200 hover:border-indigo-300 dark:border-slate-700 dark:hover:border-cyan-500"}`}>
          <span className="relative block aspect-video bg-gradient-to-br from-indigo-800 via-slate-900 to-cyan-800 bg-cover bg-center" style={{ backgroundImage: thumbnail ? `linear-gradient(135deg,rgba(13,21,50,.18),rgba(3,10,24,.42)),url("${thumbnail}")` : undefined }}>
            <span className="absolute inset-0 grid place-items-center"><span className="grid h-8 w-8 place-items-center rounded-full border border-white/60 bg-slate-950/60 text-sm text-white shadow-lg transition group-hover:scale-110">▶</span></span>
          </span>
          <span className="block truncate px-2 py-1.5 text-[10px] font-bold text-slate-800 dark:text-slate-100">Video {index + 1}{active ? " · Selected" : ""}</span>
        </button>;
      })}
    </div>
  </section>;
}
