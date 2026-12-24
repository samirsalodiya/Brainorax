"use client";
import { useEffect, useState } from "react";

type Partner = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: "active" | "blocked";
  plan_code: string;
  seats_total: number;
  max_schools: number;
  plan_started_at: string | null;
  plan_expires_at: string | null;
  demo_expires_at: string;
  custom_domain: string | null;
  domain_verified: boolean;
  schoolCount: number;
  created_at: string;
};

type GrantForm = { planCode: string; seats: string; maxSchools: string };
type PartnerPass = { id: string; partner_id: string; is_active: boolean; expires_at: string; created_at: string; redeemed_at: string | null; redeemed_by: string | null; expired: boolean };

export function PartnerPassCodeGenerator() {
  const [partners, setPartners] = useState<Array<{ id: string; company: string; name: string; email: string }>>([]);
  const [passes, setPasses] = useState<PartnerPass[]>([]);
  const [partnerId, setPartnerId] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const [partnersResponse, passesResponse] = await Promise.all([
        fetch("/api/admin/partners"),
        fetch("/api/admin/partner-passes"),
      ]);
      const partnersBody = await partnersResponse.json();
      const passesBody = await passesResponse.json();
      if (!partnersResponse.ok) throw new Error(partnersBody.error || "Could not load partner accounts.");
      if (!passesResponse.ok) throw new Error(passesBody.error || "Could not load partner passes.");
      const partnerRows = (partnersBody.partners || []) as Array<{ id: string; company: string; name: string; email: string }>;
      setPartners(partnerRows);
      setPasses((passesBody.passes || []) as PartnerPass[]);
      setPartnerId((current) => current || partnerRows[0]?.id || "");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load partner pass data.");
    }
  }

  useEffect(() => { void load(); }, []);

  async function generate() {
    setBusy(true); setMessage(""); setCode("");
    try {
      const response = await fetch("/api/admin/partner-passes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not generate partner pass.");
      setCode(result.code);
      setMessage(`Two-month partner licence pass created. Expires ${new Date(result.expiresAt).toLocaleDateString("en-IN")}. Copy and share it now; the code is shown only once.`);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not generate partner pass.");
    } finally { setBusy(false); }
  }

  async function revoke(id: string) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/partner-passes", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: false }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not revoke pass.");
      setMessage("Unused partner pass revoked.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not revoke pass.");
    } finally { setBusy(false); }
  }

  return <section className="rounded-2xl border border-violet-500/30 bg-violet-950/20 p-5 space-y-3">
    <div><h5 className="text-sm font-black text-violet-200">🤝 Partner licence pass</h5><p className="mt-1 text-xs text-slate-400">Generate a one-time, two-month licence pass for a specific partner. The pass can only be redeemed by that partner&apos;s account.</p></div>
    {partners.length ? <div className="flex flex-wrap items-end gap-3"><label className="min-w-64 flex-1 text-[10px] font-bold uppercase text-slate-400">Partner account<select value={partnerId} onChange={(event) => setPartnerId(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-bold text-white">{partners.map((partner) => <option key={partner.id} value={partner.id}>{partner.company} · {partner.name} · {partner.email}</option>)}</select></label><button type="button" disabled={busy || !partnerId} onClick={() => void generate()} className="rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-black text-white hover:bg-violet-500 disabled:opacity-50">{busy ? "Working…" : "Generate Partner Pass"}</button></div> : <p className="text-xs text-slate-500">No partner accounts are available yet.</p>}
    {message && <p role="status" className="rounded-lg border border-violet-500/30 bg-violet-950/40 p-3 text-xs text-violet-100">{message}</p>}
    {code && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4"><code className="select-all font-mono text-xl font-black tracking-widest text-emerald-100">{code}</code><button type="button" onClick={() => navigator.clipboard.writeText(code).then(() => setMessage("Partner pass copied to clipboard." )).catch(() => setMessage("Select and copy the pass code above."))} className="rounded-lg border border-emerald-500/40 px-3 py-2 text-xs font-bold text-emerald-200">📋 Copy pass</button></div>}
    {passes.length > 0 && <div className="space-y-2 pt-1"><p className="text-[10px] font-black uppercase tracking-wide text-slate-500">Recent partner passes</p>{passes.slice(0, 8).map((pass) => { const partner = partners.find((item) => item.id === pass.partner_id); const redeemed = Boolean(pass.redeemed_at); const state = redeemed ? "Redeemed" : pass.expired ? "Expired" : pass.is_active ? "Unused · active" : "Revoked"; return <div key={pass.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-[11px]"><div><span className="font-bold text-slate-200">{partner?.company || "Partner"}</span><span className="ml-2 text-slate-500">{state} · expires {new Date(pass.expires_at).toLocaleDateString("en-IN")}</span></div>{pass.is_active && !redeemed && !pass.expired && <button type="button" disabled={busy} onClick={() => void revoke(pass.id)} className="rounded-md border border-rose-800 px-2 py-1 font-bold text-rose-300 disabled:opacity-50">Revoke</button>}</div>; })}</div>}
  </section>;
}

export function PartnerProgramPanel() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [grantId, setGrantId] = useState<string | null>(null);
  const [grantForm, setGrantForm] = useState<GrantForm>({ planCode: "commission_50", seats: "100", maxSchools: "2147483647" });
  const [passes, setPasses] = useState<PartnerPass[]>([]);
  const [issuedPass, setIssuedPass] = useState<{ code: string; partner: string; expiresAt: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/admin/partners");
      const d = await r.json();
      setPartners(d.partners || []);
      const passResponse = await fetch("/api/admin/partner-passes");
      const passData = await passResponse.json();
      if (passResponse.ok) setPasses(passData.passes || []);
    } catch { setMsg("Could not load partners."); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function action(partnerId: string, act: "activate" | "block") {
    setActionLoading(partnerId + act); setMsg("");
    try {
      const r = await fetch("/api/admin/partners", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ partnerId, action: act }) });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Failed."); return; }
      setMsg(`Partner ${act === "activate" ? "activated" : "blocked"} ✅`);
      await load();
    } catch { setMsg("Network error."); }
    finally { setActionLoading(null); }
  }

  async function grantPlan(partnerId: string) {
    setActionLoading(partnerId + "grant"); setMsg("");
    try {
      const r = await fetch("/api/admin/partners", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerId, action: "grant_plan", planCode: grantForm.planCode, seats: Number(grantForm.seats), maxSchools: Number(grantForm.maxSchools) }),
      });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Failed."); return; }
      setMsg("Plan granted ✅"); setGrantId(null);
      await load();
    } catch { setMsg("Network error."); }
    finally { setActionLoading(null); }
  }

  async function generatePass(partner: Partner) {
    setActionLoading(partner.id + "pass"); setMsg(""); setIssuedPass(null);
    try {
      const response = await fetch("/api/admin/partner-passes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ partnerId: partner.id }) });
      const body = await response.json();
      if (!response.ok) { setMsg(body.error || "Could not generate pass."); return; }
      setIssuedPass({ code: body.code, partner: partner.company, expiresAt: body.expiresAt });
      setMsg("Partner pass generated. Copy it now; the full code is only shown once. ✅");
      await load();
    } catch { setMsg("Network error while generating partner pass."); }
    finally { setActionLoading(null); }
  }

  async function revokePass(id: string) {
    setActionLoading(id + "revoke"); setMsg("");
    try {
      const response = await fetch("/api/admin/partner-passes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, isActive: false }) });
      const body = await response.json();
      if (!response.ok) { setMsg(body.error || "Could not revoke pass."); return; }
      setMsg("Unused pass revoked. ✅");
      await load();
    } catch { setMsg("Network error while revoking partner pass."); }
    finally { setActionLoading(null); }
  }

  const planBadgeStyle = (code: string) => {
    if (code === "pro") return "bg-violet-900/60 text-violet-300 border border-violet-700";
    if (code === "growth") return "bg-cyan-900/60 text-cyan-300 border border-cyan-700";
    if (code === "starter") return "bg-emerald-900/60 text-emerald-300 border border-emerald-700";
    return "bg-slate-800 text-slate-400 border border-slate-700";
  };

  return (
    <div className="rounded-2xl bg-[#0d1322] border border-indigo-500/30 p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-2">
            🤝 Partner Program
          </div>
          <h4 className="text-lg font-black text-white">Partner Accounts ({partners.length})</h4>
          <p className="text-xs text-slate-400 mt-0.5">Manage partner plans, view custom domains, activate or block accounts.</p>
        </div>
        <button onClick={load} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700">🔄 Refresh</button>
      </div>

      <PartnerCommissionPayouts />
      {msg && <div className={`rounded-xl px-4 py-2 text-xs font-bold border ${msg.includes("✅") ? "bg-emerald-900/30 border-emerald-700 text-emerald-300" : "bg-red-900/30 border-red-700 text-red-300"}`}>{msg}</div>}
      {issuedPass && <div className="rounded-xl border border-amber-500/50 bg-amber-950/30 p-4 text-xs text-amber-100"><p className="font-black">One-time pass for {issuedPass.partner} · expires {new Date(issuedPass.expiresAt).toLocaleDateString("en-IN")}</p><code className="mt-2 block select-all rounded-lg bg-slate-950 px-3 py-2 font-mono text-lg tracking-widest">{issuedPass.code}</code><button type="button" onClick={() => navigator.clipboard.writeText(issuedPass.code).then(() => setMsg("Pass copied to clipboard. ✅")).catch(() => setMsg("Select and copy the pass code above."))} className="mt-2 rounded-lg border border-amber-500/40 px-3 py-1.5 font-bold">Copy pass</button></div>}

      {loading ? (
        <div className="py-10 text-center text-slate-500 text-xs animate-pulse">Loading partners…</div>
      ) : partners.length === 0 ? (
        <div className="py-10 text-center text-slate-500 text-xs">No partners registered yet. Share the partner registration link to onboard resellers.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-700/60">
                {["Partner", "Plan", "Schools", "Custom Domain", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 text-[10px] font-black uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {partners.map(p => (
                <>
                  <tr key={p.id} className="hover:bg-slate-800/20 transition-colors">
                    {/* Partner */}
                    <td className="px-3 py-3">
                      <p className="font-black text-white">{p.company}</p>
                      <p className="text-slate-400">{p.name} · {p.email}</p>
                      <p className="text-slate-500">{p.phone}</p>
                    </td>
                    {/* Plan */}
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${planBadgeStyle(p.plan_code)}`}>
                        {p.plan_code}
                      </span>
                      <p className="text-slate-500 mt-1">{p.seats_total} seats · {p.max_schools} schools</p>
                      {p.plan_expires_at && <p className="text-slate-600 text-[10px]">Exp: {new Date(p.plan_expires_at).toLocaleDateString("en-IN")}</p>}
                    </td>
                    {/* Schools */}
                    <td className="px-3 py-3">
                      <span className="text-white font-black text-base">{p.schoolCount}</span>
                      <span className="text-slate-500"> / {p.max_schools}</span>
                    </td>
                    {/* Custom Domain */}
                    <td className="px-3 py-3">
                      {p.custom_domain ? (
                        <div>
                          <p className="font-mono text-indigo-300 text-[11px]">{p.custom_domain}</p>
                          {p.domain_verified
                            ? <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-400">🟢 Verified</span>
                            : <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-400">🟡 DNS Pending</span>
                          }
                        </div>
                      ) : (
                        <span className="text-slate-600 text-[10px]">Not set</span>
                      )}
                    </td>
                    {/* Status */}
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${p.status === "active" ? "bg-emerald-900/50 text-emerald-300 border border-emerald-700" : "bg-red-900/50 text-red-300 border border-red-700"}`}>
                        {p.status}
                      </span>
                    </td>
                    {/* Actions */}
                    <td className="px-3 py-3">
                      <div className="flex flex-col gap-1.5">
                        {p.status === "active"
                          ? <button disabled={!!actionLoading} onClick={() => action(p.id, "block")} className="px-2.5 py-1 rounded-lg bg-red-900/40 text-red-300 border border-red-800 text-[10px] font-bold hover:bg-red-900/60 disabled:opacity-50">Block</button>
                          : <button disabled={!!actionLoading} onClick={() => action(p.id, "activate")} className="px-2.5 py-1 rounded-lg bg-emerald-900/40 text-emerald-300 border border-emerald-800 text-[10px] font-bold hover:bg-emerald-900/60 disabled:opacity-50">Activate</button>
                        }
                        <button disabled={!!actionLoading} onClick={() => generatePass(p)} className="px-2.5 py-1 rounded-lg bg-amber-900/40 text-amber-200 border border-amber-800 text-[10px] font-bold hover:bg-amber-900/60 disabled:opacity-50">{actionLoading === p.id + "pass" ? "Generating…" : "Generate 2-Month Pass"}</button>
                        <button disabled={!!actionLoading} onClick={() => setGrantId(grantId === p.id ? null : p.id)} className="px-2.5 py-1 rounded-lg bg-indigo-900/40 text-indigo-300 border border-indigo-800 text-[10px] font-bold hover:bg-indigo-900/60">
                          {grantId === p.id ? "Cancel" : "Grant Plan"}
                        </button>
                      </div>
                    </td>
                  </tr>
                  {/* Grant Plan inline form */}
                  {grantId === p.id && (
                    <tr key={p.id + "-grant"} className="bg-indigo-950/30">
                      <td colSpan={6} className="px-4 py-4">
                        <div className="flex flex-wrap items-end gap-3">
                          <div>
                            <label className="text-[10px] font-black uppercase text-indigo-300 block mb-1">Plan</label>
                            <select value={grantForm.planCode} onChange={e => setGrantForm(f => ({ ...f, planCode: e.target.value }))} className="rounded-lg border border-indigo-700 bg-slate-900 px-2 py-1.5 text-xs text-white">
                            </select>
                          </div>
                          <button disabled={!!actionLoading} onClick={() => grantPlan(p.id)} className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-black hover:bg-indigo-500 disabled:opacity-50">
                            {actionLoading === p.id + "grant" ? "Saving…" : "✓ Grant 1-Month Commission Plan"}
                          </button>
                        </div>
                        <p className="text-[10px] text-indigo-400 mt-2">Plan will be active for 1 year from today. Partner will get immediate access to paid features including custom domain.</p>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {passes.length > 0 && <section className="rounded-xl border border-slate-700 p-4"><h5 className="mb-3 text-xs font-black uppercase tracking-wide text-slate-300">Partner pass history</h5><div className="space-y-2">{passes.map(pass => {const partner = partners.find(item => item.id === pass.partner_id); const redeemed = Boolean(pass.redeemed_at); return <div key={pass.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-800/60 px-3 py-2 text-[11px]"><div><span className="font-bold text-white">{partner?.company || "Partner"}</span><span className="ml-2 text-slate-400">{redeemed ? `Redeemed ${new Date(pass.redeemed_at!).toLocaleDateString("en-IN")}` : pass.expired ? "Expired" : pass.is_active ? "Unused · active" : "Revoked"} · expires {new Date(pass.expires_at).toLocaleDateString("en-IN")}</span></div>{pass.is_active && !redeemed && !pass.expired && <button disabled={!!actionLoading} onClick={() => revokePass(pass.id)} className="rounded-lg border border-red-800 px-2.5 py-1 font-bold text-red-300 disabled:opacity-50">{actionLoading === pass.id + "revoke" ? "Revoking…" : "Revoke"}</button>}</div>;})}</div></section>}
    </div>
  );
}

function PartnerCommissionPayouts() {
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [references, setReferences] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const load = async () => { const response = await fetch("/api/admin/partner-commissions"); const body = await response.json(); if (response.ok) setRows(body.commissions || []); };
  useEffect(() => { load().catch(() => setMessage("Could not load commission payouts.")); }, []);
  async function markPaid(id: string) { setBusy(id); setMessage(""); try { const response = await fetch("/api/admin/partner-commissions", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, reference: references[id] }) }); const body = await response.json(); if (!response.ok) { setMessage(body.error || "Payout update failed."); return; } setMessage("Payout marked as paid."); await load(); } catch { setMessage("Network error while saving payout."); } finally { setBusy(""); } }
  return <section className="rounded-2xl bg-slate-900 border border-emerald-700/40 p-4 space-y-3"><div><h5 className="font-black text-white">Partner commission payouts</h5><p className="text-[11px] text-slate-400">Due after four working days. Send payment to the saved UPI/bank details, then record the transaction reference.</p></div>{message && <p className="text-xs text-amber-300">{message}</p>}<div className="space-y-2 max-h-96 overflow-auto">{rows.map(row => {const id=String(row.id);const due=Boolean(row.isDue);const paid=row.status==="paid";const payout=row.payoutDetails as Record<string,string>|null;const partner=row.partners as Record<string,unknown>|null;const school=row.schools as Record<string,unknown>|null;return <div key={id} className="grid gap-2 md:grid-cols-[1fr_auto] rounded-xl border border-slate-700 p-3 text-xs"><div><p className="font-bold text-white">{String(partner?.company||"Partner")} · {String(school?.name||"School")}</p><p className="text-slate-400">Commission ₹{(Number(row.commission_amount_paise)/100).toFixed(2)} · due {new Date(String(row.payout_due_at)).toLocaleString("en-IN")}</p><p className="text-cyan-200">{payout?.method==="upi"?`UPI: ${payout.upiId}`:payout?`Bank: ${payout.accountName} · A/C ${payout.accountNumber} · IFSC ${payout.ifsc}`:"Payout details not saved"}</p><p className={paid?"text-emerald-300":"text-amber-300"}>{paid?`Paid · ${String(row.payment_reference||"")}`:due?"Due for payout":"Not due yet"}</p></div>{!paid&&due&&<div className="flex gap-2"><input value={references[id]||""} onChange={e=>setReferences(current=>({...current,[id]:e.target.value}))} placeholder="Bank / UPI reference" className="min-w-0 rounded-lg bg-slate-800 border border-slate-700 px-2 text-white"/><button onClick={()=>markPaid(id)} disabled={busy===id||!payout} className="rounded-lg bg-emerald-700 px-3 py-2 font-bold text-white disabled:opacity-50">{busy===id?"Saving…":"Mark paid"}</button></div>}</div>;})}</div></section>;
}
