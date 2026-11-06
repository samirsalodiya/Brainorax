import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { ALL_QUESTIONS } from "@/lib/questions";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const assessment = await withDb((db) =>
    [...db.assessments].reverse().find((a) => a.userId === user.id)
  );
  if (!assessment) return NextResponse.json({ assessment: null, questions: [] });
  const questions = assessment.questionIds
    .map((qid) => ALL_QUESTIONS.find((q) => q.id === qid))
    .filter(Boolean);
  const institutionAccess = await getInstitutionAssessmentAccess(user);
  if (institutionAccess.demoOnly) return NextResponse.json({ error: "Assessment history and results are unavailable in institution demo mode." }, { status: 403 });
  if (user.schoolId && institutionAccess.error) return NextResponse.json({ error: "Could not verify your institution assessment access." }, { status: 503 });
  if (user.schoolId && institutionAccess.paymentRequired) return NextResponse.json({ error: "Pay your school's student access fee from your dashboard to unlock assessment history." }, { status: 403 });
  const responseAssessment = institutionAccess.allowed && !assessment.paymentId
    ? { ...assessment, paymentId: "institution" }
    : assessment;
  return NextResponse.json({ assessment: responseAssessment, questions });
}
