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

export function PartnerProgramPanel() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [grantId, setGrantId] = useState<string | null>(null);
  const [grantForm, setGrantForm] = useState<GrantForm>({ planCode: "starter", seats: "100", maxSchools: "5" });

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/admin/partners");
      const d = await r.json();
      setPartners(d.partners || []);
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

      {msg && <div className={`rounded-xl px-4 py-2 text-xs font-bold border ${msg.includes("✅") ? "bg-emerald-900/30 border-emerald-700 text-emerald-300" : "bg-red-900/30 border-red-700 text-red-300"}`}>{msg}</div>}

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
                              <option value="starter">Starter</option>
                              <option value="growth">Growth</option>
                              <option value="pro">Pro</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-black uppercase text-indigo-300 block mb-1">Total Seats</label>
                            <input type="number" value={grantForm.seats} onChange={e => setGrantForm(f => ({ ...f, seats: e.target.value }))} className="rounded-lg border border-indigo-700 bg-slate-900 px-2 py-1.5 text-xs text-white w-20" min={1} />
                          </div>
                          <div>
                            <label className="text-[10px] font-black uppercase text-indigo-300 block mb-1">Max Schools</label>
                            <input type="number" value={grantForm.maxSchools} onChange={e => setGrantForm(f => ({ ...f, maxSchools: e.target.value }))} className="rounded-lg border border-indigo-700 bg-slate-900 px-2 py-1.5 text-xs text-white w-20" min={1} />
                          </div>
                          <button disabled={!!actionLoading} onClick={() => grantPlan(p.id)} className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-black hover:bg-indigo-500 disabled:opacity-50">
                            {actionLoading === p.id + "grant" ? "Saving…" : "✓ Grant 1-Year Plan"}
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
    </div>
  );
}
