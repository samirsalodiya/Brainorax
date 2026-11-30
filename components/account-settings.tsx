"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type SettingsData = {
  consents: { marketing: boolean; partnerSharing: boolean };
  preferences: { email_reminders: boolean; whatsapp_reminders?: boolean };
};
type TicketResponse = { request: { ticket_code: string } };

export function AccountSettings() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    try {
      setData(await api<SettingsData>("/api/account/tools"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Account settings could not be loaded. Please try again.");
    }
  }

  useEffect(() => { void load(); }, []);

  async function saveConsent(changes: { marketing_consent?: boolean; partner_sharing_consent?: boolean }) {
    if (!data) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await api<{ consents: SettingsData["consents"]; preferences: SettingsData["preferences"] }>("/api/account/tools", {
        method: "POST",
        body: JSON.stringify({ action: "preferences", ...data.preferences, ...changes }),
      });
      setData({ ...data, consents: result.consents, preferences: result.preferences });
      setNotice("Your preference has been saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Preference could not be saved.");
    } finally { setBusy(false); }
  }

  async function downloadData() {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/account/tools?export=1");
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Data export could not be prepared.");
      }
      const blobUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = "brainorax-account-data.json";
      anchor.click();
      URL.revokeObjectURL(blobUrl);
      setNotice("Your data export has been downloaded.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Data export could not be prepared.");
    } finally { setBusy(false); }
  }

  async function requestDeletion() {
    if (!window.confirm("Submit a request to delete your account and personal data? This creates a support ticket; it does not immediately delete the account.")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/account/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_request" }),
      });
      const result = await response.json() as TicketResponse & { error?: string };
      if (!response.ok) throw new Error(result.error || "Request could not be submitted.");
      setNotice(`Deletion request submitted. Ticket number: ${result.request.ticket_code}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request could not be submitted.");
    } finally { setBusy(false); }
  }

  return (
    <section className="glass rounded-3xl border border-indigo-100 bg-white/80 p-6 shadow-xl dark:border-indigo-900/50 dark:bg-slate-900/80">
      <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Your information</p>
      <h2 className="mt-1 font-heading text-xl font-black text-slate-900 dark:text-white">Privacy and data</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Download a copy of your profile, assessment responses and results, action plan, preferences, and support tickets. PIN and device security data are excluded.</p>
      {error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">{error}</p> : null}
      {notice ? <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200">{notice}</p> : null}
      {!data ? <p className="mt-4 text-sm text-slate-500">Loading privacy settings…</p> : (
        <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-200">
          <label className="flex items-start gap-2"><input type="checkbox" checked={data.consents.marketing} disabled={busy} onChange={(event) => void saveConsent({ marketing_consent: event.target.checked })} className="mt-0.5" /><span>Send me Brainorax offers via WhatsApp/SMS/email (optional; unsubscribe anytime).</span></label>
          <label className="flex items-start gap-2"><input type="checkbox" checked={data.consents.partnerSharing} disabled={busy || !data.consents.partnerSharing} onChange={(event) => void saveConsent({ partner_sharing_consent: event.target.checked })} className="mt-0.5" /><span>Share relevant information with Brainorax partners (optional; you can withdraw consent). This stays off until the specific partner, data, and purpose are disclosed.</span></label>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button disabled={busy} onClick={() => void downloadData()} className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Download my data</button>
        <button disabled={busy} onClick={() => void requestDeletion()} className="rounded-full border border-rose-300 px-4 py-2 text-sm font-bold text-rose-700 disabled:opacity-50 dark:text-rose-300">Request account deletion</button>
      </div>
      <p className="mt-3 text-xs text-slate-500">Account deletion is reviewed by support to handle associated records safely; submitting this request creates a trackable ticket.</p>
    </section>
  );
}
