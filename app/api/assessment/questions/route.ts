import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";
import { ALL_QUESTIONS } from "@/lib/questions";
import { withRouteTiming } from "@/lib/route-timing";

const QUESTIONS_PER_CHUNK = 3;

export const GET = withRouteTiming("assessment.questions", async (request: NextRequest, timer) => {
  const user = await timer.measure("session", getSessionUser);
  if (!user || user.role !== "student") return NextResponse.json({ error: "Student login required." }, { status: 401 });

  const assessmentId = request.nextUrl.searchParams.get("assessmentId") || "";
  const requestedOffset = Number(request.nextUrl.searchParams.get("offset") || 0);
  if (!assessmentId || !Number.isSafeInteger(requestedOffset) || requestedOffset < 0) {
    return NextResponse.json({ error: "Invalid assessment question range." }, { status: 400 });
  }

  const { data: assessment, error } = await timer.measure("assessment_lookup", () => supabase
    .from("assessments")
    .select("id,user_id,track,question_ids,status,payment_id")
    .eq("id", assessmentId)
    .eq("user_id", user.id)
    .maybeSingle());
  if (error) return NextResponse.json({ error: "Could not load assessment questions." }, { status: 503 });
  if (assessment && ["parents", "jobseeker"].includes(String(assessment.track))) return NextResponse.json({ error: "This assessment is no longer available." }, { status: 410 });
  if (!assessment || assessment.status !== "in_progress") return NextResponse.json({ error: "This assessment is no longer in progress." }, { status: 404 });

  const offset = Math.floor(requestedOffset / QUESTIONS_PER_CHUNK) * QUESTIONS_PER_CHUNK;
  const access = user.schoolId
    ? await timer.measure("school_access", () => getInstitutionAssessmentAccess(user))
    : null;
  if (access?.error) return NextResponse.json({ error: "Could not verify your institution assessment access." }, { status: 503 });
  if (user.schoolId && !access?.allowed) return NextResponse.json({ error: "Your institution assessment access is not active." }, { status: 403 });
  const paymentUnlocked = Boolean(assessment.payment_id || access?.allowed);
  if (offset >= 10 && !paymentUnlocked) {
    return NextResponse.json({ error: "Unlock the remaining assessment questions to continue." }, { status: 402 });
  }

  const questionIds = Array.isArray(assessment.question_ids) ? assessment.question_ids.map(String) : [];
  const questionMap = new Map(ALL_QUESTIONS.map((question) => [question.id, question]));
  const visibleEnd = paymentUnlocked ? offset + QUESTIONS_PER_CHUNK : Math.min(offset + QUESTIONS_PER_CHUNK, 10);
  const questions = questionIds.slice(offset, visibleEnd)
    .map((id) => questionMap.get(id))
    .filter(Boolean);
  const response = NextResponse.json({ offset, questions });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
});
