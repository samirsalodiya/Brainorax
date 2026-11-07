"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";
import { SchoolGuidebook } from "@/components/school-guidebook";
import { AppShell } from "@/components/app-shell";
import type { Assessment, CareerReport, User } from "@/lib/types";

type Payload = { student: { id: string; name: string; classGrade: string }; schoolName: string; assessment: { id: string; track: Assessment["track"]; status: "completed"; report: CareerReport }; staffName: string; staffRole: User["role"] };
export default function SchoolStudentGuidebookPage() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const studentId = new URLSearchParams(window.location.search).get("studentId") || "";
    if (!studentId) { setError("Choose a student from your school dashboard."); return; }
    api<Payload>(`/api/school/student-report?studentId=${encodeURIComponent(studentId)}`).then(setData).catch((cause) => setError(cause instanceof Error ? cause.message : "Could not open this student guidebook."));
  }, []);
  if (error) return <AppShell name="School staff" role="school"><section className="rounded-2xl bg-white p-6 dark:bg-slate-950"><h1 className="text-xl font-black">Guidebook unavailable</h1><p className="mt-2 text-sm">{error}</p><a className="btn-primary mt-4 inline-flex px-4 py-2 text-sm" href="/school/dashboard">Return to school dashboard</a></section></AppShell>;
  if (!data) return <AppShell name="School staff" role="school"><p className="p-8 text-center">Loading student guidebook…</p></AppShell>;
  return <SchoolGuidebook name={data.student.name} institutionName={data.schoolName} classGrade={data.student.classGrade} assessmentId={data.assessment.id} role={data.staffRole} report={data.assessment.report} onDownload={() => undefined} downloading={false} enableWorksheets={false} />;
}
