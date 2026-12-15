"use client";

import { useEffect, useRef, useState } from "react";

type Notice = { id: string; ticket_code?: string; subject?: string; title?: string; message?: string; response?: string; href?: string; created_at?: string; updated_at?: string; read_at?: string | null };
export function SupportBell({ audience }: { audience: "account" | "partner" }) {
  const [items, setItems] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const endpoint = audience === "partner" ? "/api/partner/support-notifications" : "/api/account/support-notifications";
  const panel = useRef<HTMLDivElement>(null);
  const unreadCount = items.filter((item) => !item.read_at).length;
  async function load() {
    try { const response = await fetch(endpoint, { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Notifications unavailable."); setItems(data.notifications ?? []); setError(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Notifications unavailable."); }
  }
  useEffect(() => { void load(); const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 60000); return () => window.clearInterval(timer); }, [endpoint]);
  useEffect(() => { if (!open) return; const close = (event: MouseEvent) => { if (!panel.current?.contains(event.target as Node)) setOpen(false); }; document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close); }, [open]);
  async function markRead() { if (!unreadCount) return; try { const response = await fetch(endpoint, { method: "POST" }); if (response.ok) setItems((current) => current.map((item) => ({ ...item, read_at: item.read_at || new Date().toISOString() }))); } catch { /* next refresh retries */ } }
  return <div ref={panel} className="relative">
    <button type="button" onClick={() => { const next = !open; setOpen(next); if (next) void markRead(); }} aria-label={`Support notifications${unreadCount ? `, ${unreadCount} unread` : ""}`} aria-expanded={open} className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" aria-hidden="true">🔔{unreadCount ? <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-rose-600 px-1 text-[9px] font-black leading-4 text-white">{unreadCount > 9 ? "9+" : unreadCount}</span> : null}</button>
    {open ? <section className="absolute right-0 top-11 z-[100] w-[min(21rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900" aria-label="Support notifications"><div className="flex items-center justify-between"><h2 className="text-sm font-extrabold text-slate-900 dark:text-white">Support updates</h2><button type="button" onClick={() => void load()} className="text-xs font-bold text-indigo-600 dark:text-cyan-300">Refresh</button></div>{error ? <p role="status" className="mt-3 text-xs text-rose-600">{error}</p> : items.length ? <ul className="mt-2 max-h-80 space-y-2 overflow-auto">{items.map((item) => <li key={item.id}><a href={item.href || (audience === "partner" ? "/partner/dashboard" : "/dashboard#support")} onClick={() => setOpen(false)} className="block rounded-xl bg-indigo-50 p-3 text-xs dark:bg-slate-800"><span className="font-black text-indigo-800 dark:text-cyan-200">{item.ticket_code || "Support reply"} · {item.subject || item.title || "Support update"}</span><span className="mt-1 block whitespace-pre-wrap text-slate-700 dark:text-slate-200">{item.message || item.response || "An admin replied to a support ticket."}</span></a></li>)}</ul> : <p className="mt-3 text-xs text-slate-500">No new support replies.</p>}</section> : null}
  </div>;
}



