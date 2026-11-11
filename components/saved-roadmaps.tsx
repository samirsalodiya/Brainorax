"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { deleteSavedRoadmapPdf, downloadRoadmapPdf, listSavedRoadmapPdfs, type SavedRoadmapPdf } from "@/lib/roadmap-downloads";

export function SavedRoadmaps({ userId }: { userId: string }) {
  const [items, setItems] = useState<SavedRoadmapPdf[]>([]);
  const [ready, setReady] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [downloadingCategory, setDownloadingCategory] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    let active = true;
    const refresh = () => { setLoadError(""); void listSavedRoadmapPdfs().then((saved) => { if (active) setItems(saved); }).catch((error: unknown) => { if (active) setLoadError(error instanceof Error ? error.message : "Could not load saved PDFs."); }).finally(() => { if (active) setReady(true); }); };
    const handleSaved = (event: Event) => { if ((event as CustomEvent<{ userId?: string }>).detail?.userId === userId) refresh(); };
    refresh();
    window.addEventListener("brainorax:roadmap-saved", handleSaved);
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("brainorax:roadmap-saved", handleSaved); window.removeEventListener("focus", refresh); };
  }, [userId]);

  const removeRoadmap = async (item: SavedRoadmapPdf) => {
    if (!window.confirm(`Delete the saved ${item.categoryName} roadmap PDF? This cannot be undone.`)) return;
    setDeletingCategory(item.categoryId);
    setDeleteError("");
    try {
      await deleteSavedRoadmapPdf(item.userId, item.categoryId);
    } catch {
      setDeleteError("Could not delete this saved PDF. Please try again.");
    } finally {
      setDeletingCategory(null);
    }
  };

  const downloadRoadmap = async (item: SavedRoadmapPdf) => {
    setDownloadingCategory(item.categoryId);
    setDownloadError("");
    try { await downloadRoadmapPdf(item); }
    catch (error) { setDownloadError(error instanceof Error ? error.message : "Could not download this PDF. Please try again."); }
    finally { setDownloadingCategory(null); }
  };

  return <section className="mt-6 rounded-3xl border border-indigo-100 bg-white/85 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">Career roadmap PDFs</p><h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">Your saved roadmaps</h2></div>
      <Link href="/guide" className="text-xs font-bold text-indigo-700 hover:underline dark:text-cyan-300">Explore career guide →</Link>
    </div>
    {loadError && <p className="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-400" role="alert">{loadError} <button type="button" onClick={() => { setReady(false); void listSavedRoadmapPdfs().then(setItems).catch((error: unknown) => setLoadError(error instanceof Error ? error.message : "Could not load saved PDFs.")).finally(() => setReady(true)); }} className="underline">Retry</button></p>}
    {deleteError && <p className="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-400" role="alert">{deleteError}</p>}
    {downloadError && <p className="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-400" role="alert">{downloadError}</p>}
    {!ready ? <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading saved roadmaps…</p> : items.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => <article key={`${item.userId}-${item.categoryId}`} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/60">
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">{item.categoryName}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Saved {new Date(item.createdAt).toLocaleDateString()}</p></div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2"><button type="button" disabled={downloadingCategory === item.categoryId} onClick={() => void downloadRoadmap(item)} className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60">{downloadingCategory === item.categoryId ? "Preparing…" : "Download PDF"}</button><button type="button" disabled={deletingCategory === item.categoryId} onClick={() => void removeRoadmap(item)} className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950">{deletingCategory === item.categoryId ? "Deleting…" : "Delete"}</button></div>
      </article>)}
    </div> : <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">When you create a category roadmap PDF in Career Guide, it is saved to your account and can be downloaded again on another device. It stays here until you delete it.</p>}
  </section>;
}
