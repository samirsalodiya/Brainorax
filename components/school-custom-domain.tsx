"use client";
import { useCallback, useEffect, useState } from "react";

const PROXY_WORKER_HOST =
  process.env.NEXT_PUBLIC_PROXY_WORKER_HOST ||
  "brainorax-proxy.samirsalodiya.workers.dev";

export function SchoolCustomDomain({ isPaid }: { isPaid: boolean }) {
  const [domainInput, setDomainInput] = useState("");
  const [domainSaved, setDomainSaved] = useState<string | null>(null);
  const [domainVerified, setDomainVerified] = useState(false);
  const [httpsReady, setHttpsReady] = useState(false);
  const [domainVerifiedAt, setDomainVerifiedAt] = useState<string | null>(null);
  const [managedByPartner, setManagedByPartner] = useState(false);
  const [partnerBrandName, setPartnerBrandName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const fetchDomain = useCallback(async () => {
    try {
      const r = await fetch("/api/school/custom-domain");
      if (!r.ok) return;
      const d = await r.json();
      setDomainSaved(d.domain || null);
      setDomainInput(d.domain || "");
      setDomainVerified(d.verified || false);
      setHttpsReady(d.httpsReady || false);
      setDomainVerifiedAt(d.verifiedAt || null);
      setManagedByPartner(Boolean(d.managedByPartner));
      setPartnerBrandName(d.partnerBrandName || null);
    } catch {}
  }, []);

  useEffect(() => { fetchDomain(); }, [fetchDomain]);

  async function saveDomain(value = domainInput) {
    setMsg(""); setLoading(true);
    try {
      const r = await fetch("/api/school/custom-domain", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", domain: value }),
      });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Could not save."); return; }
      setDomainInput(d.domain || value); setDomainSaved(d.domain || value); setDomainVerified(false);
      setHttpsReady(false);
      window.dispatchEvent(new Event("institution-branding-updated"));
      setMsg(`Domain saved! Add a CNAME for ${d.domain || value} pointing to the target below, then verify DNS.`);
    } catch { setMsg("Network error."); }
    finally { setLoading(false); }
  }

  async function verifyDomain() {
    setMsg(""); setLoading(true);
    try {
      const r = await fetch("/api/school/custom-domain", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify" }),
      });
      const d = await r.json();
      setDomainVerified(d.verified || false);
      setHttpsReady(d.httpsReady || false);
      if (d.verified) setDomainVerifiedAt(new Date().toISOString());
      window.dispatchEvent(new Event("institution-branding-updated"));
      setMsg(d.message || "");
    } catch { setMsg("Network error."); }
    finally { setLoading(false); }
  }

  async function removeDomain() {
    if (!confirm("Remove your custom domain? Students will use brainorax.com links again.")) return;
    setLoading(true);
    try {
      await fetch("/api/school/custom-domain", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove" }),
      });
      setDomainSaved(null); setDomainInput(""); setDomainVerified(false);
      setHttpsReady(false);
      setDomainVerifiedAt(null); setMsg("");
      window.dispatchEvent(new Event("institution-branding-updated"));
    } finally { setLoading(false); }
  }

  const domainParts = domainSaved?.split(".") || [];
  const multiPartSuffix = new Set(["co.in", "com.in", "org.in", "net.in", "co.uk", "org.uk", "com.au", "net.au", "co.nz", "com.sg"]);
  const suffixLength = domainParts.length >= 3 && multiPartSuffix.has(domainParts.slice(-2).join(".")) ? 3 : 2;
  const subdomain = domainSaved && domainParts.length > suffixLength
    ? domainParts.slice(0, -suffixLength).join(".")
    : domainSaved ? "@" : "";
  const isApexDomain = Boolean(domainSaved && subdomain === "@");
  const recommendationBase = domainSaved && isApexDomain
    ? domainSaved
    : domainSaved?.startsWith("www.") ? domainSaved.slice(4) : domainSaved;
  const suggestedDomain = recommendationBase ? `app.${recommendationBase}` : null;
  const showDedicatedHostTip = Boolean(domainSaved && !domainVerified && (isApexDomain || subdomain === "www"));

  return (
    <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900/50 dark:bg-slate-950 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            🌐 Custom App Domain
            {!isPaid ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700">
                Paid plan required
              </span>
            ) : domainVerified && httpsReady ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700">
                🟢 HTTPS Active
              </span>
            ) : domainVerified ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-700">
                🟡 HTTPS Setup Needed
              </span>
            ) : domainSaved ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700">
                🟡 DNS Pending
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400">
                Not set
              </span>
            )}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Connect your school&apos;s own domain — students see your school URL, not brainorax.com.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Use a dedicated subdomain such as <strong>app.yourschool.com</strong>; this leaves any existing <strong>www</strong> CNAME untouched.
          </p>
        </div>
      </div>

      {/* Locked for demo/unpaid */}
      {!isPaid ? (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          🔒 Custom domain is available after activating a paid school plan.{" "}
          <a href="/school/upgrade" className="underline font-bold">View plans →</a>
        </div>
      ) : managedByPartner ? (
        <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm leading-6 text-violet-900 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-100">
          This school automatically uses {partnerBrandName || "its partner"}&apos;s domain{domainSaved ? <>: <strong>{domainSaved}</strong></> : ""}. Domain changes are managed only from the partner dashboard.
        </div>
      ) : (
        <>
          {/* Domain Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Your app subdomain
            </label>
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 dark:focus:border-cyan-500"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value.toLowerCase().trim())}
                placeholder="app.yourschool.com"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => void saveDomain()}
                disabled={loading || !domainInput || domainInput === domainSaved}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
              >
                {loading ? "Saving…" : "Save"}
              </button>
            </div>
          </div>

          {showDedicatedHostTip && suggestedDomain && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100">
              <p className="font-black">Keep existing DNS records intact</p>
              <p className="mt-1">{isApexDomain ? <>A standard CNAME at <code>@</code> can conflict with existing A/AAAA records.</> : <>The <code>www</code> host may already be used by your website.</>} Add a separate, unused host instead: <strong>{suggestedDomain}</strong>, with CNAME name <strong>app</strong>. This will not replace the existing <code>www</code> record.</p>
              <button type="button" onClick={() => void saveDomain(suggestedDomain)} disabled={loading} className="mt-2 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-black text-amber-900 disabled:opacity-50 dark:border-amber-600 dark:bg-slate-900 dark:text-amber-100">Use {suggestedDomain}</button>
            </div>
          )}

          {/* DNS Instructions */}
          {domainSaved && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-700/50 bg-indigo-50/60 dark:bg-indigo-900/20 p-4 space-y-3">
              <p className="text-xs font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
                Step 1 — Add this DNS record at your domain registrar
              </p>
              <p className="text-xs text-indigo-700 dark:text-indigo-300">
                Go to GoDaddy, Namecheap, Cloudflare, or your domain registrar and add:
              </p>
              <p className="text-xs leading-5 text-indigo-800 dark:text-indigo-200">
                DNS verification confirms the CNAME only. Your DNS/hosting provider must also attach this hostname to the proxy and provision its HTTPS certificate before browsers can open student links securely.
              </p>
              <div className="rounded-lg border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-indigo-100 dark:border-indigo-800">
                      <th className="text-left px-3 py-2 text-indigo-600 dark:text-indigo-400 font-black">Type</th>
                      <th className="text-left px-3 py-2 text-indigo-600 dark:text-indigo-400 font-black">Name</th>
                      <th className="text-left px-3 py-2 text-indigo-600 dark:text-indigo-400 font-black">Value (CNAME Target)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-3 py-2 font-black text-slate-800 dark:text-white">CNAME</td>
                      <td className="px-3 py-2 font-mono text-slate-700 dark:text-slate-200">{subdomain}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <code className="font-mono text-indigo-700 dark:text-indigo-300 text-[11px] break-all">
                            {PROXY_WORKER_HOST}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(PROXY_WORKER_HOST);
                              setCopied(true);
                              setTimeout(() => setCopied(false), 1500);
                            }}
                            className="shrink-0 px-2 py-1 rounded-md bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] hover:bg-indigo-200"
                          >
                            {copied ? "Copied ✓" : "Copy"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400">
                ⏱ DNS changes can take 15 minutes to 24 hours to propagate globally.
              </p>

              {/* Verify */}
              <div className="pt-2 border-t border-indigo-200 dark:border-indigo-700">
                <p className="text-xs font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wide mb-2">
                  Step 2 — Check DNS and HTTPS
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={verifyDomain}
                    disabled={loading}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {loading ? "Checking…" : "Verify DNS →"}
                  </button>
                  {domainVerified && domainVerifiedAt && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      ✅ DNS verified on {new Date(domainVerifiedAt).toLocaleDateString("en-IN")}{httpsReady ? " · HTTPS ready" : " · HTTPS certificate/host setup pending"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Message */}
          {msg && (
            <div className={`rounded-xl px-4 py-3 text-sm border ${
              msg.includes("DNS and HTTPS are ready") || msg.includes("saved")
                ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400"
                : "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300"
            }`}>
              {msg}
            </div>
          )}

          {/* Remove */}
          {domainSaved && (
            <button
              type="button"
              onClick={removeDomain}
              disabled={loading}
              className="text-xs text-red-500 hover:text-red-700 dark:hover:text-red-400 font-medium underline"
            >
              Remove custom domain
            </button>
          )}
        </>
      )}
    </section>
  );
}
