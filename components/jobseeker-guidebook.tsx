"use client";

import { useEffect, useState } from "react";
import type { Assessment, JobSeekerProfile, User } from "@/lib/types";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import Link from "next/link";
import { getJobSeekerFocusAreas } from "@/lib/jobseeker-focus";

export function JobSeekerGuidebook({ user, assessment, profile, lang, onDownload, downloading }: {
  user: User; assessment: Assessment; profile: JobSeekerProfile; lang: string; onDownload: () => void; downloading: boolean;
}) {
  const focusAreas = getJobSeekerFocusAreas(profile);
  const [translations, setTranslations] = useState<string[]>([]);
  const [ready, setReady] = useState(lang === "en");
  const weeklyPriority = profile.modules[5]?.observations.find((item) => item.questionId === "JSM6_Q15")?.selectedResponse;
  const pages = [
    { title: "Your Job Search Companion", text: "Use this guide to organize your next job-search steps. Your selected answers can help you choose useful role research, skill practice, and application actions. Hiring needs vary by employer and role, so keep your plan flexible." },
    { title: "Your job-search snapshot", text: "These are practical areas to explore from the choices you selected—not a job match, score, or prediction. Use the next pages as flexible worksheets and keep only the steps that fit your circumstances." },
    { title: "1. Choose a role direction", text: "Choose 1–3 role titles to research for the next two weeks. For each one, note the responsibilities, required qualifications, location or work mode, and one official employer source. Worksheet: Role ____ | Main responsibilities ____ | Qualification ____ | Important condition ____ | Next research step ____." },
    { title: "2. Turn a skill gap into practice", text: "Compare a real vacancy requirement with your own examples. Coursework, volunteer work, family responsibilities, personal projects, and informal experience can all provide truthful evidence. Worksheet: Requirement ____ | My example ____ | Next practice step ____ | Evidence to save ____." },
    { title: "3. Build a clear resume example", text: "Use accurate examples of your experience, certificates, results, or skill practice. Draft one bullet using: I worked on ____; I took the action ____; the evidence or outcome is ____; this relates to the role because ____." },
    { title: "4. Verify a vacancy and employer", text: "Find the role on the employer’s official career page. Check duties, location, application route, and recruiter identity. Pause and independently verify requests for fees, urgent payment, OTPs, passwords, or sensitive documents." },
    { title: "5. Track applications and follow-ups", text: "Use a simple tracker: Date | Employer and role | Official source | Resume version | Apply date | Follow-up date | Status | Next action. Keep the tracker focused on application details and store sensitive account or identity information securely." },
    { title: "6. Prepare interview examples", text: "Prepare real examples for problem-solving, teamwork, learning, responsibility, and adapting to new experiences. Use Situation, Task, Action, Result to organize your answer. Keep confidential details private and describe results accurately." },
    { title: "7. A seven-day starter plan", text: `${weeklyPriority ? `Your selected priority from the assessment: ${weeklyPriority}. Use it as a starting point, not a fixed instruction.\n\n` : "Choose a priority that feels useful for this week.\n\n"}Day 1: ____  | Day 2: ____  | Day 3: ____  | Day 4: ____  | Day 5: ____  | Day 6: ____  | Day 7: ____ . Choose realistic steps, leave room for rest and responsibilities, and adjust the workload to your situation.` },
    { title: "Limits and trusted resources", text: `${profile.supportPrompt ? "Optional support: If a reflection topic feels personally heavy, you may choose to speak with a trusted person, mentor, counsellor, or qualified professional. Your answers are a starting point for reflection.\n\n" : ""}Use this guide as a planning companion; role availability, hiring steps, and pay vary by employer and location. National Career Service: https://www.ncs.gov.in/ · National Cyber Crime Reporting Portal: https://cybercrime.gov.in/ (1930). Check official sources for current details.` },
    { title: "8. Set a weekly search rhythm", text: "Choose a pace that fits your responsibilities and energy. A few focused actions can help you build consistency. Worksheet: Research ____ roles | Tailor ____ applications | Practice ____ skill sessions | Review day ____." },
    { title: "9. Prepare a respectful outreach note", text: "A brief message can open a useful learning conversation. Keep it specific, polite, and easy to decline. Draft: Hello ____; I am exploring ____ roles. I noticed your experience with ____. Would you be open to a short conversation about your work? Thank you, ____." },
    { title: "10. Interview practice worksheet", text: "Practice at your own pace. Situation ____ | What I needed to do ____ | Steps I took ____ | What happened or what I learned ____ | One question I want to ask the interviewer ____." },
    { title: "11. After an interview or conversation", text: "Take a moment to record useful information and choose a follow-up that feels appropriate. What I learned ____ | Follow-up date ____ | One thank-you or clarification ____ | Next step and review date ____." },
    { title: "12. Your personal job-search plan", text: "Bring your worksheets together into a flexible plan. My priority role ____ | One skill to practice ____ | One work example to strengthen ____ | Search/check-in days ____ | Person or service I can ask for guidance ____ | Date to review and celebrate what I learned ____." },
  ];
  const strings = [
    ...pages.flatMap((page) => [page.title, page.text]),
    ...focusAreas.flatMap((area) => [area.title, `${area.evidenceCount} linked response signals`, area.description, area.action]),
    ...profile.modules.flatMap((module) => [module.title, ...module.observations.slice(0, 2).flatMap((item) => [item.prompt, item.selectedResponse])]),
    ...profile.nextActions,
    "Job Seeker Career Discovery", "Your personalized job-search guide", "Prepared for", "Assessment dated", "Based on your selected answers. Use the worksheets at your own pace; you can revise your priorities as your situation changes.", "View result",
  ];
  useEffect(() => {
    let active = true;
    if (lang === "en") { setTranslations([]); setReady(true); return; }
    setReady(false);
    fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: strings, target: "hinglish" }) })
      .then((response) => response.json())
      .then((data) => { if (active && Array.isArray(data.translations)) { setTranslations(data.translations); setReady(data.translations.length === strings.length); } })
      .catch(() => { if (active) setReady(false); });
    return () => { active = false; };
  // The guide is generated from an immutable completed assessment.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment.id, lang]);
  const t = (index: number) => translations[index] || strings[index] || "";
  const focusStart = pages.length * 2;
  const moduleStart = focusStart + focusAreas.length * 4;
  const actionsStart = moduleStart + profile.modules.reduce((total, module) => total + 1 + module.observations.slice(0, 2).length * 2, 0);
  const footerIndex = strings.length - 2;

  return <AppShell name={user.name} role={user.role}>
    <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">{t(strings.length - 6)}</p><h1 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{t(strings.length - 5)}</h1><p className="mt-1 text-xs text-slate-500">{t(strings.length - 4)} {user.name} · {t(strings.length - 3)} {new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p></div><div className="flex items-center gap-2"><LanguageSelector shared /><ThemeToggle /><button disabled={downloading || !ready} onClick={onDownload} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{downloading ? "Preparing PDF…" : !ready ? "Preparing selected language…" : `Download PDF · ${lang.toUpperCase()}`}</button><Link href="/report" className="btn-primary px-4 py-2 text-sm font-bold">{t(strings.length - 1)}</Link></div></div>
    <div className="graduate-guide-pages mx-auto max-w-4xl space-y-5">
      {pages.map((page, index) => <article key={page.title} className="graduate-guide-page flex min-h-[690px] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 text-slate-900 shadow-lg md:p-10">
        <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Brainorax · {t(strings.length - 6)} · {index + 1}/{pages.length}</p><h2 className="mt-6 text-3xl font-black">{t(index * 2)}</h2><p className="mt-5 whitespace-pre-line text-base leading-8">{t(index * 2 + 1)}</p>
          {index === 1 && <><div className="mt-8 grid gap-3 md:grid-cols-3">{focusAreas.map((area, areaIndex) => { const start = focusStart + areaIndex * 4; return <div key={area.id} className="rounded-xl border border-indigo-100 bg-indigo-50 p-4"><h3 className="font-bold">{t(start)}</h3><p className="mt-1 text-xs font-semibold text-indigo-700">{t(start + 1)}</p><p className="mt-2 text-sm leading-relaxed">{t(start + 2)}</p><p className="mt-3 border-t border-indigo-100 pt-3 text-sm font-semibold">{t(start + 3)}</p></div>; })}</div><h3 className="mt-8 text-lg font-black">Your selected answer examples</h3><div className="mt-3 space-y-3">{profile.modules.map((module, moduleIndex) => { let cursor = moduleStart; for (let i = 0; i < moduleIndex; i++) cursor += 1 + profile.modules[i].observations.slice(0, 2).length * 2; return <div key={module.id} className="rounded-xl border border-slate-200 p-4"><h3 className="font-bold">{t(cursor)}</h3><p className="mt-1 text-sm text-slate-600">{module.answered} answered · {module.skipped} skipped</p>{module.observations.slice(0, 2).map((item, itemIndex) => <p key={item.questionId} className="mt-2 text-sm"><strong>{item.questionId}:</strong> {t(cursor + 1 + itemIndex * 2)} · {t(cursor + 2 + itemIndex * 2)}</p>)}</div>; })}</div></>}
          {index === 8 && <ol className="mt-8 list-decimal space-y-2 pl-6 text-sm leading-6">{profile.nextActions.map((_, actionIndex) => <li key={actionIndex}>{t(actionsStart + actionIndex)}</li>)}</ol>}
        </div><footer className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500">{t(footerIndex)}</footer>
      </article>)}
    </div>
    <style jsx global>{`@media print { @page { size: A4 portrait; margin: 12mm; } .no-print { display:none !important; } .graduate-guide-pages { max-width:100% !important; } .graduate-guide-page { break-after:page; page-break-after:always; box-shadow:none !important; margin:0 !important; min-height:260mm !important; } }`}</style>
  </AppShell>;
}
