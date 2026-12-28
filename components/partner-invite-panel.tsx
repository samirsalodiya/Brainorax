"use client";

import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/logo";

type Invite = { id: string; max_uses: number; used_count: number; expires_at: string; expired?: boolean; revoked_at: string | null; created_at: string; inviteUrl: string | null };
type Slots = { isDemo: boolean; unlimited?: boolean; maxSchools: number; activeSchools: number; remaining: number };

const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function PartnerInvitePanel({ partnerName, isDemo }: { partnerName: string; isDemo: boolean }) {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [slots, setSlots] = useState<Slots | null>(null);
  const [maxUses, setMaxUses] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/partner/invites");
    if (!r.ok) return;
    const d = await r.json();
    setInvites(d.invites || []);
    setSlots(d.slots);
    setMaxUses((v) => v || (d.slots?.unlimited ? "" : String(d.slots?.remaining || "")));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function create() {
    setMsg(""); setBusy(true);
    try {
      const r = await fetch("/api/partner/invites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ maxUses: Number(maxUses) || undefined }) });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Could not create link."); return; }
      await load();
    } finally { setBusy(false); }
  }

  async function revoke(id: string) {
    if (!confirm("Revoke this link? Unused registrations will stop working.")) return;
    await fetch(`/api/partner/invites/${id}/revoke`, { method: "POST" });
    load();
  }

  function copy(url: string, id: string) {
    navigator.clipboard.writeText(url).then(() => { setCopied(id); setTimeout(() => setCopied(""), 1500); });
  }

  const inp = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-6 space-y-4 shadow-sm">
      <div>
        {isDemo ? <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><Logo size="sm" href="/" /><span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">This is a demo account</span></div> : <p className="mb-1 text-xs font-bold text-indigo-700 dark:text-cyan-300">{partnerName}</p>}
        <h3 className="font-black text-slate-900 dark:text-white">Invite schools</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Create an invitation link. Each school enters its own details and sets a private password.</p>
      </div>

      {slots && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-700/50 bg-indigo-50/60 dark:bg-indigo-900/20 px-4 py-3 text-sm text-indigo-900 dark:text-indigo-200 space-y-1">
          <p className="font-bold">
            {slots.isDemo ? "Demo partner" : "Your plan"}: {slots.unlimited ? "No school cap" : `${slots.maxSchools} school${slots.maxSchools === 1 ? "" : "s"}`} · <span className="text-emerald-700 dark:text-emerald-400">{slots.unlimited ? "Unlimited slots" : `${slots.remaining} slot${slots.remaining === 1 ? "" : "s"} left`}</span>
          </p>
          <p className="text-xs opacity-80">
            Schools join as a 48-hour demo. A school uses one plan slot and seats only when you click <strong>Activate (Paid)</strong> after receiving payment.
            {slots.isDemo && " Demo partners: up to 2 schools, each with 1 teacher + 3 students, Brainorax branding."}
          </p>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">School registrations allowed on this link</label>
        <input type="number" min={1} max={slots?.unlimited ? undefined : slots?.remaining || 1} placeholder={slots?.unlimited ? "No limit" : "School limit"} className={inp} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
      </div>
      {msg && <p className="text-sm text-red-600 dark:text-red-400">{msg}</p>}
      <button id="partner-create-invite" onClick={create} disabled={busy || !slots || slots.remaining <= 0} className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/20 hover:opacity-90 disabled:opacity-50">
        {busy ? "Creating…" : "Create school invitation link"}
      </button>
      <p className="text-[11px] text-slate-400">License links stay active for up to 60 days. Manually created links expire after 30 days and follow your plan&apos;s school limit.</p>

      <div className="space-y-3">
        {invites.map((i) => {
          const expired = Boolean(i.expired);
          const dead = Boolean(i.revoked_at) || expired || i.used_count >= i.max_uses;
          return (
            <div key={i.id} className={`rounded-xl border p-4 space-y-2 ${dead ? "border-slate-200 dark:border-slate-700 opacity-60" : "border-slate-200 dark:border-slate-700"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{partnerName}</span>
                <span className="text-slate-400">Created {fmt(i.created_at)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-slate-900 dark:text-white">School invite</span>
                <span className="text-slate-500">{i.max_uses >= 2_147_483_647 ? `${i.used_count} joined · No fixed cap` : `${i.used_count}/${i.max_uses} used`}</span>
              </div>
              {i.inviteUrl && !dead && (
                <div className="flex gap-2">
                  <input readOnly value={i.inviteUrl} className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-cyan-700 dark:text-cyan-300" />
                  <button onClick={() => copy(i.inviteUrl!, i.id)} className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 whitespace-nowrap">{copied === i.id ? "Copied ✓" : "Copy link"}</button>
                </div>
              )}
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{i.revoked_at ? "Revoked" : expired ? "Expired" : `Expires ${fmt(i.expires_at)}`}</span>
                {!dead && <button onClick={() => revoke(i.id)} className="px-2 py-1 rounded-md border border-red-300 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-bold">Revoke unused link</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
