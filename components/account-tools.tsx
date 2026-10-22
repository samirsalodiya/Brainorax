"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type PlanItem = { id: string; title: string; explanation: string; completed: boolean; completed_at?: string | null };
type Ticket = { id: string; ticket_code: string; subject: string; status: string; response?: string | null; created_at: string };
type AccountToolsData = {
  actionPlan: PlanItem[];
  preferences: { dashboard_reminders: boolean; email_reminders: boolean; whatsapp_reminders: boolean };
  supportRequests: Ticket[];
  consents: { marketing: boolean; partnerSharing: boolean };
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
  useEffect(() => { void load(); }, []);

  async function toggle(item: PlanItem) {
    if (!data) return;
    setError("");
    try {
      const result = await api<{ item: Pick<PlanItem, "id" | "completed" | "completed_at"> }>("/api/account/tools", { method: "POST", body: JSON.stringify({ action: "complete", id: item.id, completed: !item.completed }) });
      setData({ ...data, actionPlan: data.actionPlan.map((entry) => entry.id === item.id ? { ...entry, ...result.item } : entry) });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update this action."); }
  }

  async function savePreferences(changes: Partial<AccountToolsData["consents"] & { dashboard_reminders: boolean }>) {
    if (!data) return;
    setBusy(true); setError("");
    try {
      const body = { action: "preferences", dashboard_reminders: changes.dashboard_reminders ?? data.preferences.dashboard_reminders, email_reminders: data.preferences.email_reminders, ...(typeof changes.marketing === "boolean" ? { marketing_consent: changes.marketing } : {}), ...(typeof changes.partnerSharing === "boolean" ? { partner_sharing_consent: changes.partnerSharing } : {}) };
      const result = await api<{ preferences: AccountToolsData["preferences"]; consents: AccountToolsData["consents"] }>("/api/account/tools", { method: "POST", body: JSON.stringify(body) });
      setData({ ...data, preferences: result.preferences, consents: result.consents });
      setNotice("Your preference has been saved.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save your preference."); }
    finally { setBusy(false); }
  }

  async function downloadData() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/account/tools?export=1");
      if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || "Export could not be prepared."); }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "brainorax-account-data.json"; anchor.click(); URL.revokeObjectURL(url);
      setNotice("Your data export has been downloaded.");
    } catch (e) { setError(e instanceof Error ? e.message : "Export could not be prepared."); }
    finally { setBusy(false); }
  }

  async function submitRequest(kind: "support" | "delete_request") {
    const isDelete = kind === "delete_request";
    if (isDelete && !window.confirm("Submit a request to delete your account and personal data? This creates a support ticket; it does not immediately delete the account.")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await api<{ request: Ticket }>("/api/account/tools", { method: "POST", body: JSON.stringify({ action: kind, subject: isDelete ? undefined : subject, message: isDelete ? undefined : message, category: "general" }) });
      setNotice(`Request submitted. Your ticket number is ${response.request.ticket_code}.`);
      setSubject(""); setMessage(""); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Request could not be submitted."); }
    finally { setBusy(false); }
  }

  return <section className="mt-6 space-y-5" aria-label="Personal action plan and account tools">
    <div className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Your next steps</p><h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">Personal action plan</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Short, optional actions from your assessment result. Mark each one when you complete it.</p></div>
        <label className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"><input type="checkbox" checked={Boolean(data?.preferences.dashboard_reminders)} disabled={!data || busy} onChange={(event) => void savePreferences({ dashboard_reminders: event.target.checked })} />Dashboard reminders</label>
      </div>
      {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
      {notice ? <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200">{notice}</p> : null}
      {!data ? <p className="mt-4 text-sm text-slate-500">Loading your plan…</p> : data.actionPlan.length ? <ol className="mt-4 space-y-3">{data.actionPlan.map((item, index) => <li key={item.id} className="flex gap-3 rounded-2xl border border-slate-100 p-4 dark:border-slate-800"><input aria-label={`Mark action ${index + 1} complete`} type="checkbox" checked={item.completed} onChange={() => void toggle(item)} className="mt-1 h-4 w-4 accent-indigo-600" /><div><p className={`text-sm font-bold ${item.completed ? "text-slate-400 line-through" : "text-slate-900 dark:text-white"}`}>{item.title}</p><p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Why this step: {item.explanation}</p></div></li>)}</ol> : <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">Complete an assessment to get practical next steps here.</p>}
      <p className="mt-3 text-xs text-slate-500">WhatsApp and email reminders are not active yet. No reminders are sent outside this dashboard.</p>
    </div>

    <div className="grid gap-5 md:grid-cols-2">
      <div className={card}>
        <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Your information</p><h2 className="mt-1 font-heading text-lg font-black text-slate-900 dark:text-white">Privacy and data</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Download a copy of your profile, assessment responses and results, action plan, preferences, and support tickets. PIN and device security data are excluded.</p>
        <div className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-200">
          <label className="flex items-start gap-2"><input type="checkbox" checked={Boolean(data?.consents.marketing)} disabled={!data || busy} onChange={(event) => void savePreferences({ marketing: event.target.checked })} className="mt-0.5" /><span>Send me Brainorax offers via WhatsApp/SMS/email (optional; unsubscribe anytime).</span></label>
          <label className="flex items-start gap-2"><input type="checkbox" checked={Boolean(data?.consents.partnerSharing)} disabled={!data || busy || !data.consents.partnerSharing} onChange={(event) => void savePreferences({ partnerSharing: event.target.checked })} className="mt-0.5" /><span>I agree to share relevant information with Brainorax partners for related services (optional; withdraw anytime).</span></label>
          <p className="pl-6 text-[11px] text-amber-700 dark:text-amber-300">Partner sharing stays off until Brainorax identifies the partner, exact data, and purpose and requests specific consent.</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-3"><button disabled={busy} onClick={() => void downloadData()} className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Download my data</button><button disabled={busy} onClick={() => void submitRequest("delete_request")} className="rounded-full border border-rose-300 px-4 py-2 text-sm font-bold text-rose-700 dark:text-rose-300 disabled:opacity-50">Request account deletion</button></div>
        <p className="mt-3 text-xs text-slate-500">Deletion is reviewed by support to handle associated records safely; the request creates a trackable ticket.</p>
      </div>
      <div className={card}>
        <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">We can help</p><h2 className="mt-1 font-heading text-lg font-black text-slate-900 dark:text-white">Support and ticket tracking</h2>
        <label className="mt-3 block text-xs font-bold text-slate-600 dark:text-slate-300">Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={120} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" placeholder="What do you need help with?" /></label>
        <label className="mt-3 block text-xs font-bold text-slate-600 dark:text-slate-300">Message<textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3000} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" placeholder="Describe the issue or question" /></label>
        <button disabled={busy || !message.trim()} onClick={() => void submitRequest("support")} className="mt-3 rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Create support ticket</button>
        {data?.supportRequests?.length ? <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800"><p className="text-xs font-bold text-slate-600 dark:text-slate-300">Recent requests</p>{data.supportRequests.slice(0, 5).map((ticket) => <div key={ticket.id} className="flex flex-wrap justify-between gap-2 text-xs"><span><strong>{ticket.ticket_code}</strong> · {ticket.subject}{ticket.response ? <span className="block pt-1 text-slate-500">Reply: {ticket.response}</span> : null}</span><span className="capitalize text-indigo-600 dark:text-cyan-400">{ticket.status.replaceAll("_", " ")}</span></div>)}</div> : null}
      </div>
    </div>
  </section>;
}
