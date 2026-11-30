"use client";
import { useCallback, useEffect, useState } from "react";

type Step = "idle" | "scanning" | "confirming" | "done" | "disabling";

export function TwoFactorSettings() {
  const [enabled, setEnabled] = useState(false);
  const [enabledAt, setEnabledAt] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("idle");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedBackup, setCopiedBackup] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const r = await fetch("/api/auth/2fa");
      const d = await r.json();
      setEnabled(d.enabled || false);
      setEnabledAt(d.enabledAt || null);
    } catch {}
  }, []);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  async function startSetup() {
    setMsg(""); setBusy(true);
    try {
      const r = await fetch("/api/auth/2fa", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setup" }),
      });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Could not start setup."); return; }
      setQrDataUrl(d.qrDataUrl);
      setSecret(d.secret);
      setStep("scanning");
    } catch { setMsg("Network error."); }
    finally { setBusy(false); }
  }

  async function confirmSetup() {
    if (!/^\d{6}$/.test(code.replace(/\s/g, ""))) {
      setMsg("Enter the 6-digit code from your authenticator app."); return;
    }
    setMsg(""); setBusy(true);
    try {
      const r = await fetch("/api/auth/2fa", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm", code }),
      });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Incorrect code."); return; }
      setBackupCodes(d.backupCodes || []);
      setEnabled(true);
      setStep("done");
      setMsg("");
    } catch { setMsg("Network error."); }
    finally { setBusy(false); }
  }

  async function disable2FA() {
    if (!code) { setMsg("Enter your 6-digit authenticator code to disable 2FA."); return; }
    setMsg(""); setBusy(true);
    try {
      const r = await fetch("/api/auth/2fa", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disable", code }),
      });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error || "Could not disable 2FA."); return; }
      setEnabled(false); setEnabledAt(null);
      setStep("idle"); setCode(""); setMsg("✅ 2FA has been disabled.");
    } catch { setMsg("Network error."); }
    finally { setBusy(false); }
  }

  function copySecret() {
    navigator.clipboard.writeText(secret);
    setCopiedSecret(true); setTimeout(() => setCopiedSecret(false), 1500);
  }

  function copyBackupCodes() {
    navigator.clipboard.writeText(backupCodes.join("\n"));
    setCopiedBackup(true); setTimeout(() => setCopiedBackup(false), 1500);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap text-base">
            🔐 Two-Factor Authentication (2FA)
            {enabled ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300">
                🟢 Enabled
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400">
                Off
              </span>
            )}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Use Google Authenticator or any TOTP app. Even if someone knows your password, they cannot log in without the 6-digit code.
          </p>
          {enabled && enabledAt && (
            <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
              Active since {new Date(enabledAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          )}
        </div>
      </div>

      {/* ── STATE: idle / not enabled ───────────────────────────────── */}
      {step === "idle" && !enabled && (
        <div className="space-y-3">
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700/40 p-4 space-y-2">
            <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">📱 Compatible apps (free):</p>
            <div className="flex flex-wrap gap-2">
              {["Google Authenticator", "Microsoft Authenticator", "Authy", "1Password"].map((app) => (
                <span key={app} className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  {app}
                </span>
              ))}
            </div>
          </div>
          <button
            onClick={startSetup}
            disabled={busy}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {busy ? "Setting up…" : "🔐 Enable Two-Factor Authentication"}
          </button>
        </div>
      )}

      {/* ── STATE: scanning QR ──────────────────────────────────────── */}
      {step === "scanning" && (
        <div className="space-y-4">
          {/* Step 1 */}
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-700/50 bg-indigo-50/60 dark:bg-indigo-900/20 p-4 space-y-3">
            <p className="text-xs font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wide">
              Step 1 — Scan QR Code
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Open <strong>Google Authenticator</strong> → tap <strong>+</strong> → Scan QR code
            </p>
            {qrDataUrl && (
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="2FA QR Code — scan with Google Authenticator"
                  className="rounded-xl border-4 border-white dark:border-slate-700 shadow-lg"
                  width={200}
                  height={200}
                />
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
              Can&apos;t scan? Enter this key manually:
            </p>
            <div className="flex items-center gap-2 justify-center">
              <code className="font-mono text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg text-indigo-700 dark:text-indigo-300 select-all tracking-widest break-all text-center">
                {secret.match(/.{1,4}/g)?.join(" ") || secret}
              </code>
              <button
                type="button"
                onClick={copySecret}
                className="px-2 py-2 rounded-lg bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] hover:bg-indigo-200 whitespace-nowrap"
              >
                {copiedSecret ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-700/50 bg-emerald-50/60 dark:bg-emerald-900/20 p-4 space-y-3">
            <p className="text-xs font-black text-emerald-900 dark:text-emerald-200 uppercase tracking-wide">
              Step 2 — Enter Verification Code
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enter the 6-digit code shown in your authenticator app to confirm setup.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="w-full text-center text-2xl font-black tracking-[0.5em] rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
            />
            <button
              onClick={confirmSetup}
              disabled={busy || code.length < 6}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              {busy ? "Verifying…" : "✅ Confirm & Enable 2FA"}
            </button>
          </div>
        </div>
      )}

      {/* ── STATE: done — show backup codes ─────────────────────────── */}
      {step === "done" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-300 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/20 p-4 space-y-3">
            <p className="text-xs font-black text-amber-900 dark:text-amber-200 uppercase tracking-wide">
              ⚠️ Save Your Backup Codes — Shown Only Once!
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              If you lose your phone, use these codes to log in. Each code works only once.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {backupCodes.map((c) => (
                <code
                  key={c}
                  className="font-mono text-sm font-black text-center bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-700 rounded-lg px-3 py-2 tracking-widest select-all"
                >
                  {c}
                </code>
              ))}
            </div>
            <button
              type="button"
              onClick={copyBackupCodes}
              className="w-full py-2 rounded-xl bg-amber-100 dark:bg-amber-800/40 text-amber-800 dark:text-amber-300 font-bold text-sm hover:bg-amber-200 border border-amber-300 dark:border-amber-700"
            >
              {copiedBackup ? "Copied ✓" : "📋 Copy All Backup Codes"}
            </button>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 p-4">
            <p className="text-sm font-black text-emerald-700 dark:text-emerald-300">
              🎉 2FA is now active on your account!
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Every login will now ask for your 6-digit authenticator code after your password.
            </p>
          </div>
        </div>
      )}

      {/* ── STATE: enabled — show disable option ────────────────────── */}
      {enabled && step !== "done" && step !== "scanning" && (
        <div className="space-y-3">
          {step !== "disabling" ? (
            <button
              onClick={() => { setStep("disabling"); setCode(""); setMsg(""); }}
              className="text-xs text-red-500 hover:text-red-700 dark:hover:text-red-400 font-medium underline"
            >
              Disable 2FA
            </button>
          ) : (
            <div className="rounded-xl border border-red-200 dark:border-red-700/50 bg-red-50 dark:bg-red-900/20 p-4 space-y-3">
              <p className="text-xs font-black text-red-700 dark:text-red-300 uppercase">
                Disable Two-Factor Authentication
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Enter your current 6-digit authenticator code to confirm.
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="w-full text-center text-xl font-black tracking-[0.5em] rounded-xl border border-red-300 dark:border-red-700 bg-white dark:bg-slate-900 px-4 py-3 outline-none focus:border-red-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => { setStep("idle"); setCode(""); setMsg(""); }}
                  className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={disable2FA}
                  disabled={busy || code.length < 6}
                  className="flex-1 py-2 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 disabled:opacity-50"
                >
                  {busy ? "Disabling…" : "Disable 2FA"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Message */}
      {msg && (
        <p className={`rounded-xl px-4 py-3 text-sm border ${
          msg.startsWith("✅")
            ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400"
            : "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300"
        }`}>
          {msg}
        </p>
      )}
    </section>
  );
}
