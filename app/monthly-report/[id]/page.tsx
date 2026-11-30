"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";

type SavedReport = {
  id: string; track: string; month_label: string; language: "English" | "Hindi" | "Hinglish";
  completed_days: number; student_name: string; school_name: string | null; class_grade: string | null;
  progress: { done?: Record<string, boolean>; notes?: Record<string, string> };
  created_at: string; updated_at: string;
};
const copy = {
  English: { title: "Monthly Personal Development Report", completion: "Monthly completion", days: "days completed", reflection: "Reflection", noReflection: "No reflection recorded", day: "Day", category: "Category", print: "Download / Print PDF", back: "Back to dashboard", school: "School", student: "Student", class: "Class / learner group", completed: "Completed", notCompleted: "Not completed", generated: "Generated", disclaimer: "Personal learning reflection, not a diagnostic assessment." },
  Hindi: { title: "मासिक व्यक्तिगत विकास रिपोर्ट", completion: "महीने की प्रगति", days: "दिन पूरे", reflection: "आत्म-चिंतन", noReflection: "कोई आत्म-चिंतन दर्ज नहीं", day: "दिन", category: "श्रेणी", print: "PDF डाउनलोड / प्रिंट करें", back: "डैशबोर्ड पर वापस जाएँ", school: "स्कूल", student: "विद्यार्थी", class: "कक्षा / विद्यार्थी समूह", completed: "पूरा", notCompleted: "अधूरा", generated: "बनाई गई तारीख", disclaimer: "यह व्यक्तिगत सीखने का रिफ्लेक्शन है, निदानात्मक आकलन नहीं।" },
  Hinglish: { title: "Monthly Personal Development Report", completion: "Monthly progress", days: "din complete", reflection: "Mera reflection", noReflection: "Koi reflection record nahi hua", day: "Day", category: "Category", print: "PDF Download / Print karein", back: "Dashboard par wapas jaayein", school: "School", student: "Student", class: "Class / learner group", completed: "Complete", notCompleted: "Complete nahi hua", generated: "Generate hua", disclaimer: "Yeh personal learning reflection hai, diagnostic assessment nahi." },
};

export default function MonthlyReportPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<SavedReport | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetch(`/api/account/monthly-personal-reports?id=${encodeURIComponent(params.id)}`, { cache: "no-store" }).then(async (response) => {
      const result = await response.json() as { report?: SavedReport; error?: string };
      if (!response.ok || !result.report) throw new Error(result.error || "Could not load this report.");
      if (active) setReport(result.report);
    }).catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load this report."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  if (loading) return <div className="p-10 text-center font-bold text-indigo-600">Loading your report…</div>;
  if (error || !report) return <AppShell><main className="mx-auto max-w-3xl p-6"><section className="rounded-3xl border border-rose-200 bg-white p-6 dark:border-rose-900 dark:bg-slate-950"><h1 className="font-heading text-xl font-black text-slate-900 dark:text-white">Report unavailable</h1><p className="mt-2 text-sm text-rose-700 dark:text-rose-300">{error || "This report could not be found."}</p><button type="button" onClick={() => router.push("/dashboard")} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">Back to dashboard</button></section></main></AppShell>;

  const t = copy[report.language] || copy.English;
  const days = Array.from({ length: 30 }, (_, index) => index + 1);
  const trackLabel = report.track === "after_graduate" ? "After Graduate" : report.track === "class_11_12" ? "Class 11–12" : "Class 9–10";
  return <AppShell name={report.student_name} role="student"><main className="mx-auto max-w-5xl p-4 pb-12 sm:p-7">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden"><button type="button" onClick={() => router.push("/dashboard")} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">← {t.back}</button><button type="button" onClick={() => window.print()} className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg">{t.print}</button></div>
    <article className="monthly-report-document rounded-3xl border border-indigo-100 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-white sm:p-9">
      <header className="rounded-2xl bg-gradient-to-r from-indigo-950 via-indigo-900 to-cyan-800 p-5 text-white sm:p-7"><p className="text-xs font-black uppercase tracking-[.16em] text-cyan-200">Brainorax LIFE365 · {report.month_label}</p><h1 className="mt-2 font-heading text-2xl font-black sm:text-3xl">{t.title}</h1><p className="mt-2 text-sm text-white/80">{trackLabel} · {report.language}</p></header>
      <section className="mt-5 grid gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 sm:grid-cols-2 dark:border-indigo-100 dark:bg-indigo-50"><div><p className="text-[10px] font-black uppercase tracking-wider text-indigo-700">{t.school}</p><p className="mt-1 text-lg font-extrabold text-slate-900">{report.school_name || "Brainorax"}</p></div><div><p className="text-[10px] font-black uppercase tracking-wider text-indigo-700">{t.student}</p><p className="mt-1 text-lg font-extrabold text-slate-900">{report.student_name}</p><p className="mt-1 text-sm text-slate-700">{t.class}: {report.class_grade || trackLabel}</p></div></section>
      <section className="mt-5 rounded-2xl bg-cyan-50 p-5 text-slate-900"><p className="text-xs font-black uppercase tracking-wider text-cyan-800">{t.completion}</p><p className="mt-1 text-3xl font-black">{report.completed_days}/30 <span className="text-base font-semibold">{t.days}</span></p><div className="mt-3 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500" style={{ width: `${Math.round(report.completed_days / 30 * 100)}%` }} /></div></section>
      <h2 className="mt-7 font-heading text-lg font-black text-slate-900">{t.title} · {t.category}: {trackLabel}</h2>
      <div className="mt-3 space-y-2">{days.map((day) => {
        const done = Boolean(report.progress?.done?.[String(day)]);
        const reflection = report.progress?.notes?.[`r${day}`]?.trim();
        return <section key={day} className="break-inside-avoid rounded-xl border border-slate-200 p-3 text-slate-900 sm:p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">{t.day} {day}</h3><span className={`rounded-full px-3 py-1 text-xs font-bold ${done ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{done ? `✓ ${t.completed}` : t.notCompleted}</span></div><p className="mt-2 text-sm leading-6"><strong>{t.reflection}:</strong> {reflection || t.noReflection}</p></section>;
      })}</div>
      <footer className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500">{t.generated} {new Date(report.updated_at).toLocaleDateString()} · {t.disclaimer}</footer>
    </article>
    <style jsx global>{`@media print { @page { size: A4; margin: 12mm; } body { background: white !important; } body * { visibility: hidden !important; } .monthly-report-document, .monthly-report-document * { visibility: visible !important; } .monthly-report-document { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; max-width: none !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; } .monthly-report-document header, .monthly-report-document section { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }`}</style>
  </main></AppShell>;
}
