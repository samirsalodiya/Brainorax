import { NextRequest, NextResponse } from "next/server";
import { withDb } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { JOB_SEEKER_QUESTIONS } from "@/lib/jobseeker-question-bank";

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { assessmentId, choice } = await request.json().catch(() => ({}));
  if (typeof assessmentId !== "string" || !["accepted", "declined"].includes(choice)) {
    return NextResponse.json({ error: "A valid assessment and consent choice are required" }, { status: 400 });
  }

  const result = await withDb((db) => {
    const assessment = db.assessments.find((item) => item.id === assessmentId && item.userId === user.id);
    if (!assessment || assessment.track !== "jobseeker" || assessment.status !== "in_progress") {
      return { error: "Job Seeker assessment is unavailable", status: 404 };
    }
    const moduleStart = assessment.questionIds.findIndex((id) => id.startsWith("JSM4"));
    if (moduleStart < 0 || assessment.currentIndex !== moduleStart) {
      return { error: "Consent is only collected before Module 4", status: 409 };
    }
    assessment.answers.__jobseeker_module4_consent = choice;
    assessment.answers.__jobseeker_module4_choice_at = new Date().toISOString();
    if (choice === "accepted") assessment.answers.__jobseeker_module4_consented_at = assessment.answers.__jobseeker_module4_choice_at;
    assessment.answers.__jobseeker_module4_consent_version = "1.1";
    assessment.answers.__jobseeker_module4_consent_module_id = "jobseekers_module4";
    if (choice === "declined") {
      for (const question of JOB_SEEKER_QUESTIONS.filter((item) => item.id.startsWith("JSM4"))) {
        assessment.answers[question.id] = "SKIP";
      }
      assessment.currentIndex = moduleStart + 20;
    }
    return { assessment };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ assessment: result.assessment });
}
