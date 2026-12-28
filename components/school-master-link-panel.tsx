"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/auth-client";
import { Logo } from "@/components/logo";

type MasterLink = { link: string | null; expiresAt?: string; usesCustomDomain?: boolean; logoUrl?: string | null; demoOnly?: boolean };

export function SchoolMasterLinkPanel({ schoolName, demoOnly }: { schoolName: string; demoOnly: boolean }) {
  const [link, setLink] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  async function load() {
    try {
      const result = await api<MasterLink>("/api/school/master-link");
      setLink(result.link || "");
      setExpiresAt(result.expiresAt || "");
      setLogoUrl(result.logoUrl || null);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not load the school link.");
    }
  }

  useEffect(() => { void load(); }, []);

  async function create() {
    setBusy(true);
    setMessage("");
    try {
      const result = await api<MasterLink>("/api/school/master-link", { method: "POST" });
      setLink(result.link || "");
      setExpiresAt(result.expiresAt || "");
      setMessage(result.link ? "Shared school link is ready. It opens registration and sign-in for both teachers and students." : "Could not create the school link.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not create the school link.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage("Select and copy the link from the field.");
    }
  }

  return <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900 dark:bg-slate-950">
    {demoOnly || logoUrl ? <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      {demoOnly ? <Logo size="sm" href="/" /> : logoUrl ? <Image src={logoUrl} alt={`${schoolName} logo`} width={160} height={40} unoptimized className="h-10 max-w-40 rounded-lg object-contain" /> : null}
      {demoOnly ? <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">This is a demo account</span> : null}
    </div> : null}
    <p className="text-[10px] font-black uppercase tracking-[.16em] text-indigo-700 dark:text-cyan-300">{demoOnly ? "Demo access link" : "School plan access link"}</p>
    <h2 className="mt-1 font-extrabold text-slate-900 dark:text-white">One link for teachers and students</h2>
    <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">Share this link for new teacher or student registration and returning account sign-in. Students are assigned to an available teacher and wait for school approval before assessment access.</p>
    {link ? <div className="mt-4 flex flex-col gap-2 sm:flex-row"><input readOnly aria-label={`${schoolName} shared school access link`} value={link} onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-200" /><button type="button" onClick={() => void copy()} className="rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white">{copied ? "Copied ✓" : "Copy link"}</button></div> : <button type="button" disabled={busy} onClick={() => void create()} className="btn-primary mt-4 w-full py-3 text-sm font-bold disabled:opacity-50">{busy ? "Preparing link…" : "Create shared school link"}</button>}
    {link ? <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400"><span>{demoOnly ? "Demo link" : "Paid plan link"} · separate from the other access mode</span>{expiresAt ? <span>Valid until {new Date(expiresAt).toLocaleDateString()}</span> : null}</div> : null}
    {message ? <p role="status" className="mt-3 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100">{message}</p> : null}
  </section>;
}
