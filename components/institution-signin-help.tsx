"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";

type Props = {
  principal?: boolean;
  institutionName?: string | null;
};

export function InstitutionSignInHelp({ principal = false, institutionName }: Props) {
  const [copied, setCopied] = useState("");
  const [contact, setContact] = useState<{ phone: string | null; email: string | null } | null>(null);
  const links = principal
    ? [{ label: "Principal sign-in", path: "/school" }, { label: "Teacher / student sign-in", path: "/school/member-login" }]
    : [{ label: "School member sign-in", path: "/school/member-login" }];

  useEffect(() => {
    if (principal) return;
    let active = true;
    api<{ institution: { phone?: string | null; email?: string | null } | null }>("/api/account/institution")
      .then((result) => { if (active && result.institution) setContact({ phone: result.institution.phone || null, email: result.institution.email || null }); })
      .catch(() => {});
    return () => { active = false; };
  }, [principal]);

  async function copy(path: string) {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
      setCopied(path);
      window.setTimeout(() => setCopied((current) => current === path ? "" : current), 2200);
    } catch {
      setCopied("error");
      window.setTimeout(() => setCopied(""), 3000);
    }
  }

  return <section className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 text-slate-900 shadow-sm dark:border-cyan-900 dark:bg-cyan-950/30 dark:text-slate-100 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-extrabold">{principal ? "Sign-in links for your institution" : "Save your school sign-in link"}</h2>
        <p className="mt-1 text-xs leading-5 text-slate-700 dark:text-slate-300">{principal ? `Share the member link with teachers and students${institutionName ? ` at ${institutionName}` : ""}.` : "Use this same link whenever you return. Sign in with the mobile number and password you chose when joining."}</p>
      </div>
      <span aria-hidden="true" className="rounded-xl bg-white px-3 py-2 text-lg shadow-sm dark:bg-slate-900">🔐</span>
    </div>
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {links.map((item) => <div key={item.path} className="flex min-w-0 items-center gap-2 rounded-xl border border-indigo-100 bg-white p-2 dark:border-slate-800 dark:bg-slate-950">
        <a href={item.path} className="min-w-0 flex-1 truncate px-1 text-xs font-bold text-indigo-700 underline decoration-indigo-300 underline-offset-2 dark:text-cyan-300 dark:decoration-cyan-800">{item.label}: brainorax.com{item.path}</a>
        <button type="button" onClick={() => void copy(item.path)} className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 dark:bg-cyan-700 dark:hover:bg-cyan-600">{copied === item.path ? "Copied" : "Copy link"}</button>
      </div>)}
    </div>
    {copied === "error" ? <p role="status" className="mt-2 text-xs text-rose-700 dark:text-rose-300">Could not copy automatically. Open the sign-in link and copy it from the browser address bar.</p> : null}
    <div className="mt-3 grid gap-2 text-xs leading-5 text-slate-700 dark:text-slate-300 sm:grid-cols-2">
      <p className="rounded-xl bg-white/75 p-3 dark:bg-slate-900/75"><strong className="text-slate-900 dark:text-white">Forgot your password?</strong> {principal ? <>Contact <a className="font-bold text-indigo-700 underline dark:text-cyan-300" href="mailto:support@brainorax.com">Brainorax Support</a> for account help.</> : <>Contact your principal to ask for account help. Don&apos;t create another account; use the existing sign-in link.</>}</p>
      <p className="rounded-xl bg-white/75 p-3 dark:bg-slate-900/75"><strong className="text-slate-900 dark:text-white">App install is optional.</strong> Brainorax works in your browser. For quicker access, use the browser menu and choose Install app or Add to Home Screen; installation does not replace your password.</p>
    </div>
    {!principal && (contact?.phone || contact?.email) ? <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">Institution contact: {contact.phone ? <a className="font-semibold underline" href={`tel:${contact.phone}`}>{contact.phone}</a> : null}{contact.phone && contact.email ? " · " : null}{contact.email ? <a className="font-semibold underline" href={`mailto:${contact.email}`}>{contact.email}</a> : null}</p> : null}
  </section>;
}
