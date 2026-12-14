"use client";

import { useEffect, useState } from "react";

type Proposal = {
  id: string; proposal_code: string; status: "sent" | "viewed" | "signed" | "expired";
  partner_name: string; company: string; email: string; phone: string; url: string | null;
  proposal_data: { planName: string; monthlyPartnerFee: number; commissionPercent: number; customTerms?: string };
  expires_at: string; created_at: string; viewed_at: string | null; signed_at: string | null;
  signer_full_name: string | null; signer_email: string | null;
};

const field = "w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400";
const money = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export function AdminPartnerProposals() {
  const [rows, setRows] = useState<Proposal[]>([]);
  const [form, setForm] = useState({ partnerName: "", company: "", email: "", phone: "", planCode: "commission_30", expiryDays: "14", customTerms: "" });
  const [createdLink, setCreatedLink] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const response = await fetch("/api/admin/partner-proposals");
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Could not load partner proposals.");
    setRows(body.proposals || []);
  }
  useEffect(() => { load().catch((error) => setMessage(error.message)); }, []);

  async function createProposal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setCreatedLink("");
    try {
      const response = await fetch("/api/admin/partner-proposals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not create proposal.");
      setCreatedLink(body.url); setMessage(`Proposal ${body.proposal.proposal_code} created.`);
      setForm({ partnerName: "", company: "", email: "", phone: "", planCode: form.planCode, expiryDays: "14", customTerms: "" });
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Network error while creating proposal."); }
    finally { setBusy(false); }
  }

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setMessage("Proposal link copied."); }
    catch { setCreatedLink(value); setMessage("Copy was blocked. Select and copy the proposal URL shown above."); }
  }

  return <section className="space-y-5 rounded-2xl border border-violet-500/30 bg-[#0d1322] p-5 shadow-xl sm:p-6">
    <header><span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-violet-200">✍ Partner agreements</span><h3 className="mt-3 text-xl font-black text-white">Partner Proposal Builder</h3><p className="mt-1 text-xs leading-5 text-slate-400">Create a private signing link, record partner acceptance, and download the signed proposal PDF.</p></header>
    <form onSubmit={createProposal} className="grid gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4 md:grid-cols-2">
      <label className="text-xs font-bold text-slate-300">Partner full name<input required maxLength={120} value={form.partnerName} onChange={(e) => setForm({ ...form, partnerName: e.target.value })} className={`${field} mt-1.5`} /></label>
      <label className="text-xs font-bold text-slate-300">Business / company<input required maxLength={160} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={`${field} mt-1.5`} /></label>
      <label className="text-xs font-bold text-slate-300">Partner email<input required type="email" maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`${field} mt-1.5`} /></label>
      <label className="text-xs font-bold text-slate-300">Phone<input required type="tel" maxLength={32} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={`${field} mt-1.5`} /></label>
      <label className="text-xs font-bold text-slate-300">Partner plan<select value={form.planCode} onChange={(e) => setForm({ ...form, planCode: e.target.value })} className={`${field} mt-1.5`}><option value="commission_30">30% Commission · ₹3,000/month</option><option value="commission_50">50% Commission · ₹5,000/month</option></select></label>
      <label className="text-xs font-bold text-slate-300">Link validity (days)<input required type="number" min={1} max={30} value={form.expiryDays} onChange={(e) => setForm({ ...form, expiryDays: e.target.value })} className={`${field} mt-1.5`} /></label>
      <label className="text-xs font-bold text-slate-300 md:col-span-2">Optional custom terms<textarea maxLength={3000} rows={3} value={form.customTerms} onChange={(e) => setForm({ ...form, customTerms: e.target.value })} placeholder="Special scope, territory, service levels, or negotiated terms" className={`${field} mt-1.5 resize-y`} /></label>
      <button disabled={busy} className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-500 disabled:opacity-50 md:col-span-2">{busy ? "Creating secure proposal…" : "Create proposal and signing link →"}</button>
    </form>
    {message && <p role="status" className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-cyan-200">{message}</p>}
    {createdLink && <div className="flex flex-col gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 sm:flex-row"><input readOnly value={createdLink} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"/><button type="button" onClick={() => copy(createdLink)} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-black text-white">Copy link</button></div>}
    <div className="overflow-x-auto rounded-xl border border-slate-700"><table className="w-full min-w-[780px] text-left text-xs"><thead className="bg-slate-900 text-[10px] uppercase tracking-wider text-slate-400"><tr>{["Proposal", "Partner", "Plan", "Status", "Expires / Signed", "Actions"].map((item) => <th key={item} className="px-3 py-3">{item}</th>)}</tr></thead><tbody className="divide-y divide-slate-800">{rows.map((row) => <tr key={row.id} className="text-slate-300"><td className="px-3 py-3"><b className="text-white">{row.proposal_code}</b><p className="mt-1 text-[10px] text-slate-500">{new Date(row.created_at).toLocaleDateString("en-IN")}</p></td><td className="px-3 py-3">{row.company}<p className="text-[10px] text-slate-500">{row.partner_name} · {row.email}</p></td><td className="px-3 py-3">{row.proposal_data?.planName}<p className="text-[10px] text-slate-500">{money(row.proposal_data?.monthlyPartnerFee)}/mo · {row.proposal_data?.commissionPercent}%</p></td><td className="px-3 py-3"><span className="rounded-full bg-indigo-500/10 px-2 py-1 font-bold capitalize text-indigo-200">{row.status}</span>{row.signer_full_name && <p className="mt-1 text-[10px]">{row.signer_full_name}</p>}</td><td className="px-3 py-3">{row.status === "signed" ? new Date(row.signed_at || "").toLocaleString("en-IN") : new Date(row.expires_at).toLocaleDateString("en-IN")}</td><td className="px-3 py-3"><div className="flex gap-2">{row.url && row.status !== "expired" ? <button onClick={() => copy(row.url!)} className="rounded-lg border border-slate-600 px-2.5 py-1.5 font-bold hover:bg-slate-800">Copy link</button> : null}{row.status === "signed" && row.url ? <a href={row.url} target="_blank" rel="noreferrer" className="rounded-lg bg-emerald-700 px-2.5 py-1.5 font-bold text-white">PDF / record</a> : null}</div></td></tr>)}{!rows.length && <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-500">No partner proposals created yet.</td></tr>}</tbody></table></div>
    <p className="text-[10px] leading-5 text-slate-500">Typed signature records the signer&apos;s name, email, consent, timestamp, and browser details. It is not Aadhaar eSign or a certificate-based digital signature.</p>
  </section>;
}
