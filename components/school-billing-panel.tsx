"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type Settings = { studentAccessMode: "free" | "paid"; studentPaymentMethod: "razorpay" | "offline" | "both"; studentFeePaise: number; gatewayProvider: "razorpay"; gatewayKeyId: string; gatewayConfigured: boolean; gatewayManagedByPartner?: boolean; partnerBrandName?: string | null };

export function SchoolBillingPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [fee, setFee] = useState("100");
  const [secret, setSecret] = useState("");
  const [keyId, setKeyId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => { api<{ settings: Settings }>("/api/school/billing-settings").then(({ settings: s }) => { setSettings(s); setFee(String(s.studentFeePaise / 100 || 100)); setKeyId(s.gatewayKeyId); }).catch((e) => setMessage(e instanceof Error ? e.message : "Could not load school billing settings.")); }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const result = await api<{ settings: Settings }>("/api/school/billing-settings", { method: "PUT", body: JSON.stringify({ studentAccessMode: settings?.studentAccessMode || "free", studentPaymentMethod: settings?.studentPaymentMethod || "razorpay", studentFeeRupees: Number(fee), gatewayKeyId: keyId, gatewaySecret: secret, gatewaySecretSaved: settings?.gatewayConfigured }) });
      setSettings(result.settings); setSecret(""); setMessage("Student access and gateway settings saved.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not save these settings."); }
    finally { setBusy(false); }
  }
  if (!settings) return <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950">Loading school billing controls…{message ? ` ${message}` : ""}</section>;
  return <form onSubmit={save} className="mt-5 rounded-2xl border border-indigo-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
    <h2 className="font-extrabold">Student access & school payment gateway</h2>
    <p className="mt-1 text-xs leading-5 text-slate-500">Set student access to free, online via Razorpay, or offline after recording the payment. School-plan billing stays separate.</p>
    {settings.gatewayManagedByPartner ? <p className="mt-3 rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-5 text-violet-900 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-100">Partner-managed billing is active. Online student payments automatically use {settings.partnerBrandName || "your partner"}&apos;s Razorpay gateway; this school cannot replace those credentials.</p> : null}
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      <label className="text-xs font-bold">Student access<select value={settings.studentAccessMode} onChange={(e) => setSettings({ ...settings, studentAccessMode: e.target.value as "free" | "paid" })} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900"><option value="free">Free access</option><option value="paid">Require student payment</option></select></label>
      {settings.studentAccessMode === "paid" ? <label className="text-xs font-bold">How students pay<select value={settings.studentPaymentMethod} onChange={(e) => setSettings({ ...settings, studentPaymentMethod: e.target.value as Settings["studentPaymentMethod"] })} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900"><option value="razorpay">Online · Razorpay</option><option value="offline">Offline · principal records payment</option><option value="both">Online or offline</option></select></label> : null}
      {settings.studentAccessMode === "paid" ? <>
        <label className="text-xs font-bold">Student access fee (INR)<input type="number" min="1" max="1000000" step="1" required value={fee} onChange={(e) => setFee(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900" /></label>
        {settings.studentPaymentMethod !== "offline" ? <>
          {settings.gatewayManagedByPartner ? <p className="self-end text-[11px] leading-5 text-slate-500">{settings.gatewayConfigured ? "The partner gateway is connected and will receive online student payments." : "Ask the partner to configure its Razorpay gateway before enabling online checkout."}</p> : <><label className="text-xs font-bold">Razorpay Key ID<input required autoComplete="off" value={keyId} onChange={(e) => setKeyId(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900" placeholder="rzp_live_…" /></label><label className="text-xs font-bold">Razorpay Key Secret<input type="password" autoComplete="new-password" value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900" placeholder={settings.gatewayConfigured ? "Saved securely · enter only to replace" : "Paste the secret from your Razorpay account"} /></label><p className="self-end text-[11px] leading-5 text-slate-500">{settings.gatewayConfigured ? "Gateway credentials are encrypted at rest; the saved secret is never displayed." : "Use Razorpay test credentials before enabling live checkout."}</p></>}
        </> : <p className="self-end text-[11px] leading-5 text-slate-500">After verifying a student’s offline receipt, issue a one-time code from the Students section.</p>}
      </> : null}
    </div>
    <button disabled={busy} className="btn-primary mt-4 px-4 py-2.5 text-xs font-bold disabled:opacity-50">{busy ? "Saving…" : "Save student access settings"}</button>
    {message ? <p role="status" className="mt-3 text-xs text-slate-600 dark:text-slate-300">{message}</p> : null}
  </form>;
}
