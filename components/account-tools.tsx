"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/auth-client";

type PlanItem = { id: string; title: string; explanation: string; completed: boolean; completed_at?: string | null };
type Ticket = { id: string; ticket_code: string; subject: string; message: string; status: string; response?: string | null; created_at: string };
type AccountToolsData = {
  actionPlan: PlanItem[];
  preferences: { dashboard_reminders: boolean; email_reminders: boolean; whatsapp_reminders: boolean };
  supportRequests: Ticket[];
};

const card = "rounded-3xl border border-indigo-100 bg-white/75 p-5 shadow-lg dark:border-indigo-900/50 dark:bg-slate-900/70";

export function AccountTools() {
  const [data, setData] = useState<AccountToolsData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try { setData(await api<AccountToolsData>("/api/account/tools")); }
    catch (e) { setError(e instanceof Error ? e.message : "Account tools could not be loaded."); }
  }
  useEffect(() => {
    void load();
    const refresh = () => void load();
    window.addEventListener("brainorax:support-refresh", refresh);
    return () => window.removeEventListener("brainorax:support-refresh", refresh);
  }, []);

  async function toggle(item: PlanItem) {
    if (!data) return;
    setError("");
    try {
      const result = await api<{ item: Pick<PlanItem, "id" | "completed" | "completed_at"> }>("/api/account/tools", { method: "POST", body: JSON.stringify({ action: "complete", id: item.id, completed: !item.completed }) });
      setData({ ...data, actionPlan: data.actionPlan.map((entry) => entry.id === item.id ? { ...entry, ...result.item } : entry) });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update this action."); }
  }

  async function saveReminderPreference(enabled: boolean) {
    if (!data) return;
    setBusy(true); setError("");
    try {
      const result = await api<{ preferences: AccountToolsData["preferences"] }>("/api/account/tools", { method: "POST", body: JSON.stringify({ action: "preferences", dashboard_reminders: enabled, email_reminders: data.preferences.email_reminders }) });
      setData({ ...data, preferences: result.preferences });
      setNotice("Your preference has been saved.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save your preference."); }
    finally { setBusy(false); }
  }

  async function submitSupportRequest() {
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await api<{ request: Ticket }>("/api/account/tools", { method: "POST", body: JSON.stringify({ action: "support", subject, message, category: "general" }) });
      setNotice(`Request submitted. Your ticket number is ${result.request.ticket_code}.`);
      setSubject(""); setMessage(""); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Request could not be submitted."); }
    finally { setBusy(false); }
  }

  return <section className="mt-6 space-y-5" aria-label="Personal action plan and support">
    <div className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Your next steps</p><h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">Personal action plan</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Short, optional actions from your assessment result. Mark each one when you complete it.</p></div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/account/settings" className="text-xs font-bold text-indigo-600 hover:underline dark:text-cyan-400">Account & privacy settings →</Link>
          <label className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"><input type="checkbox" checked={Boolean(data?.preferences.dashboard_reminders)} disabled={!data || busy} onChange={(event) => void saveReminderPreference(event.target.checked)} />Dashboard reminders</label>
        </div>
      </div>
      {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
      {notice ? <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200">{notice}</p> : null}
      {!data ? <p className="mt-4 text-sm text-slate-500">Loading your plan…</p> : data.actionPlan.length ? <ol className="mt-4 space-y-3">{data.actionPlan.map((item, index) => <li key={item.id} className="flex gap-3 rounded-2xl border border-slate-100 p-4 dark:border-slate-800"><input aria-label={`Mark action ${index + 1} complete`} type="checkbox" checked={item.completed} onChange={() => void toggle(item)} className="mt-1 h-4 w-4 accent-indigo-600" /><div><p className={`text-sm font-bold ${item.completed ? "text-slate-400 line-through" : "text-slate-900 dark:text-white"}`}>{item.title}</p><p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Why this step: {item.explanation}</p></div></li>)}</ol> : <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">Complete an assessment to get practical next steps here.</p>}
      <p className="mt-3 text-xs text-slate-500">WhatsApp and email reminders are not active yet. No reminders are sent outside this dashboard.</p>
    </div>

    <div id="support" className={card}>
      <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">We can help</p><h2 className="mt-1 font-heading text-lg font-black text-slate-900 dark:text-white">Support and ticket tracking</h2>
      <label className="mt-3 block text-xs font-bold text-slate-600 dark:text-slate-300">Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={120} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" placeholder="What do you need help with?" /></label>
      <label className="mt-3 block text-xs font-bold text-slate-600 dark:text-slate-300">Message<textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3000} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" placeholder="Describe the issue or question" /></label>
      <button disabled={busy || !subject.trim() || !message.trim()} onClick={() => void submitSupportRequest()} className="mt-3 rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Create support ticket</button>
      <button type="button" onClick={() => void load()} className="ml-3 mt-3 rounded-full border border-indigo-200 px-4 py-2 text-sm font-bold text-indigo-700 dark:border-indigo-800 dark:text-cyan-300">Refresh ticket replies</button>
      <p className="mt-2 text-xs text-slate-500">Brainorax support aims to reply within 24 hours, Monday–Saturday. Admin replies and ticket status appear here.</p>
      {data?.supportRequests?.length ? <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800"><p className="text-xs font-bold text-slate-600 dark:text-slate-300">Recent requests</p>{data.supportRequests.map((ticket) => <article key={ticket.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-700"><div className="flex flex-wrap justify-between gap-2"><strong>{ticket.ticket_code} · {ticket.subject}</strong><span className="capitalize text-indigo-600 dark:text-cyan-400">{ticket.status.replaceAll("_", " ")}</span></div><p className="mt-2 whitespace-pre-wrap text-slate-600 dark:text-slate-300">{ticket.message}</p>{ticket.response ? <p className="mt-2 whitespace-pre-wrap rounded-lg bg-emerald-50 p-2 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"><strong>Brainorax support:</strong> {ticket.response}</p> : null}</article>)}</div> : null}
    </div>
  </section>;
}

