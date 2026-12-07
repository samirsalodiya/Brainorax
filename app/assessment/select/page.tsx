"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { api } from "@/lib/auth-client";
import type { Assessment, Track, User } from "@/lib/types";

type Snapshot = {
  user: User | null;
  track?: Track;
  studentAssessment?: Assessment;
  parentAssessment?: Assessment;
  pendingApproval?: boolean;
};

type AssessmentView = "tests" | "results" | "guides";

function AssessmentCard({ title, description, assessment, locked, onStart, reportHref, guideHref, mode }: {
  title: string;
  description: string;
  assessment?: Assessment;
  locked?: boolean;
  onStart: () => void;
  reportHref?: string;
  guideHref?: string;
  mode: AssessmentView;
}) {
  const complete = assessment?.status === "completed";
  const inProgress = assessment?.status === "in_progress";
  return <article className={`rounded-3xl border bg-white p-6 shadow-sm dark:bg-slate-950 ${locked ? "border-slate-200 opacity-80 dark:border-slate-800" : "border-indigo-200 dark:border-indigo-900/60"}`}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">{complete ? "Completed" : inProgress ? "In progress" : locked ? "Locked" : "Ready"}</p><h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">{title}</h2></div>
      <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-xl text-indigo-700 dark:bg-cyan-950/40 dark:text-cyan-200">{title.startsWith("Parent") ? "♡" : "▤"}</span>
    </div>
    <p className="mt-3 min-h-12 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
    {assessment ? <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Progress: {assessment.questionIds.filter((id) => Object.hasOwn(assessment.answers, id)).length} / {assessment.questionIds.length}</p> : null}
    {locked ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">Complete the student assessment first. Then the parent reflection test will unlock automatically.</p> : null}
    <div className="mt-5 flex flex-wrap gap-3">
      {mode === "tests" ? complete && reportHref ? <Link className="btn-primary inline-flex px-5 py-2.5 text-sm font-bold" href={reportHref}>View result</Link> : <button type="button" disabled={locked} onClick={onStart} className="btn-primary px-5 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50">{inProgress ? "Continue test" : "Start test"}</button> : null}
      {mode === "results" ? complete && reportHref ? <Link className="btn-primary inline-flex px-5 py-2.5 text-sm font-bold" href={reportHref}>Open {title} result</Link> : <button type="button" disabled className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">Complete this test first</button> : null}
      {mode === "guides" ? complete && guideHref ? <Link className="btn-primary inline-flex px-5 py-2.5 text-sm font-bold" href={guideHref}>Open {title} guidebook</Link> : <button type="button" disabled className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">Complete this test first</button> : null}
      {mode === "tests" && complete && guideHref ? <Link className="inline-flex items-center rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-bold text-indigo-700 dark:border-slate-700 dark:text-cyan-200" href={guideHref}>Open guidebook</Link> : null}
    </div>
  </article>;
}

export default function AssessmentSelectPage() {
  const router = useRouter();
  const [view, setView] = useState<AssessmentView>("tests");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const requestedView = new URLSearchParams(window.location.search).get("view");
    if (requestedView === "results" || requestedView === "guides") setView(requestedView);
    void api<Snapshot>("/api/me?view=dashboard").then((data) => {
      if (!active) return;
      if (!data.user) { router.replace("/school/member-login"); return; }
      if (!data.user.schoolId) { router.replace("/assessment"); return; }
      setSnapshot(data);
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load your assessment options."); });
    return () => { active = false; };
  }, [router]);

  if (!snapshot?.user) return <main className="min-h-screen aptora-grid p-5"><div className="mx-auto mt-16 max-w-3xl space-y-4" aria-busy="true"><div className="h-10 animate-pulse rounded-xl bg-white/70"/><div className="grid gap-4 md:grid-cols-2"><div className="h-64 animate-pulse rounded-3xl bg-white/70"/><div className="h-64 animate-pulse rounded-3xl bg-white/70"/></div>{error ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{error}</p> : null}</div></main>;

  const studentComplete = snapshot.studentAssessment?.status === "completed";
  const gradeTrackLabel = snapshot.track === "senior" ? "Class 11–12" : snapshot.track === "graduate" ? "After Graduate" : "Class 9–10";
  const studentDescription = snapshot.studentAssessment?.status === "completed"
    ? `Your ${gradeTrackLabel} assessment is complete. Review its result below.`
    : `This is the student assessment assigned for ${snapshot.user.classGrade || gradeTrackLabel}. Complete it first to unlock the parent reflection test.`;
  return <AppShell name={snapshot.user.name} role={snapshot.user.role} schoolMember>
    <section className="mx-auto max-w-5xl space-y-5">
      <header className="rounded-3xl border border-indigo-100 bg-white/85 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950/85">
        <p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">School assessments</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950 dark:text-white">Choose an assessment</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Use this student account for both assessments. Student answers and parent reflections are saved as separate results.</p>
        <nav aria-label="Assessment menu" className="mt-5 flex flex-wrap gap-2">{([ ["tests", "Tests"], ["results", "Results"], ["guides", "Guidebooks"] ] as [AssessmentView, string][]).map(([key, label]) => <Link key={key} href={key === "tests" ? "/assessment/select" : `/assessment/select?view=${key}`} onClick={() => setView(key)} aria-current={view === key ? "page" : undefined} className={`rounded-full border px-4 py-2 text-xs font-bold ${view === key ? "border-indigo-600 bg-indigo-600 text-white" : "border-indigo-200 bg-white text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-200"}`}>{label}</Link>)}</nav>
        {snapshot.pendingApproval ? <p role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">Your school needs to approve access before a test can start.</p> : null}
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        <AssessmentCard title="Student assessment" description={studentDescription} assessment={snapshot.studentAssessment} locked={snapshot.pendingApproval} onStart={() => router.push("/assessment?track=student")} reportHref={snapshot.studentAssessment ? `/report?assessmentId=${encodeURIComponent(snapshot.studentAssessment.id)}` : undefined} guideHref={snapshot.studentAssessment ? `/guide?assessmentId=${encodeURIComponent(snapshot.studentAssessment.id)}` : undefined} mode={view}/>
        <AssessmentCard title="Parent reflection test" description="A family guidance reflection about learning support, communication, wellbeing, online safety, and future planning. Its report and guidebook are separate from the student result." assessment={snapshot.parentAssessment} locked={!studentComplete || Boolean(snapshot.pendingApproval)} onStart={() => router.push("/assessment?track=parents")} reportHref={snapshot.parentAssessment ? `/report?assessmentId=${encodeURIComponent(snapshot.parentAssessment.id)}` : undefined} guideHref={snapshot.parentAssessment ? `/guide?assessmentId=${encodeURIComponent(snapshot.parentAssessment.id)}` : undefined} mode={view}/>
      </div>
      <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">The school can continue to review the student assessment as before. Parent answers and the parent reflection result stay separate from school student reports.</p>
    </section>
  </AppShell>;
}
