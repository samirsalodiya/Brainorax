"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type Props = { principal?: boolean; installOnly?: boolean };
type InstitutionInfo = { institution: { slug?: string | null; customDomain?: string | null; schoolStudent?: boolean } | null };

function InstallAppButton() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event("brainorax:install-app"))} title="Install Brainorax for quicker access; installation is optional." className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1.5 font-bold text-white hover:bg-indigo-700 dark:bg-cyan-700 dark:hover:bg-cyan-600">
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" /></svg>
    Install app
  </button>;
}

export function InstitutionSignInHelp({ principal = false, installOnly = false }: Props) {
  const [copied, setCopied] = useState(false);
  const [signInUrl, setSignInUrl] = useState("");
  const path = principal ? "/school" : "/school/member-login";
  const label = principal ? "Institution sign-in" : "Institution member sign-in";

  useEffect(() => {
    if (installOnly) return;
    let active = true;
    const defaultUrl = new URL(path, "https://brainorax.com");
    if (!principal) {
      api<InstitutionInfo>("/api/account/institution", { cache: "no-store" })
        .then(({ institution }) => {
          if (!active) return;
          if (institution?.schoolStudent && institution.customDomain && institution.slug) {
            const schoolUrl = new URL(path, `https://${institution.customDomain}`);
            schoolUrl.searchParams.set("school", institution.slug);
            setSignInUrl(schoolUrl.toString());
          } else {
            setSignInUrl(defaultUrl.toString());
          }
        })
        .catch(() => { if (active) setSignInUrl(defaultUrl.toString()); });
    } else {
      setSignInUrl(defaultUrl.toString());
    }
    return () => { active = false; };
  }, [path, principal, installOnly]);

  if (installOnly) return <div className="mt-3"><InstallAppButton /></div>;

  async function copyLink() {
    if (!signInUrl) return;
    try {
      await navigator.clipboard.writeText(signInUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  // Keep the student-facing text concise, while the anchor and Copy button
  // retain the full school-specific URL including its ?school=... binding.
  const displayUrl = signInUrl ? `${new URL(signInUrl).host}${new URL(signInUrl).pathname}` : "Loading sign-in link…";

  return <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
    <span className="font-bold text-slate-700 dark:text-slate-300">{label}:</span>
    <a href={signInUrl || undefined} className="max-w-full truncate font-semibold text-indigo-700 underline underline-offset-2 dark:text-cyan-300">{displayUrl}</a>
    <button type="button" disabled={!signInUrl} onClick={() => void copyLink()} className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-300 dark:hover:bg-slate-800">{copied ? "Copied" : "Copy link"}</button>
    <InstallAppButton />
    {copied ? <span role="status" aria-live="polite" className="sr-only">Sign-in link copied.</span> : null}
  </div>;
}
