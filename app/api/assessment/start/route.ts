import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { id, iso } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";
import { ALL_QUESTIONS } from "@/lib/questions";
import { trackFromClass } from "@/lib/referral";
import type { Assessment } from "@/lib/types";

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  if (user.role !== "student") return NextResponse.json({ error: "Assessment access is available to student accounts only." }, { status: 403 });
  const institutionAccess = await getInstitutionAssessmentAccess(user);
  if (institutionAccess.error) return NextResponse.json({ error: "Could not verify your institution assessment access." }, { status: 503 });
  if (user.schoolId && !institutionAccess.allowed) return NextResponse.json({ error: institutionAccess.paymentRequired ? "Pay your school's student access fee from your dashboard to unlock this assessment." : "This assessment category is not enabled for your institution, or its workspace is paused." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const forceNew = Boolean(body.forceNew);
  const [latestResult, paymentResult] = await Promise.all([
    supabase.from("assessments").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("payments").select("*").eq("user_id", user.id).eq("status", "success").eq("consumed", false).in("kind", ["assessment", "retest", "combo"]).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  if (latestResult.error || paymentResult.error) {
    return NextResponse.json({ error: "Could not load your assessment. Please try again." }, { status: 503 });
  }

  const latest = latestResult.data;
  if (institutionAccess.approvalRequired && latest?.status === "completed") {
    return NextResponse.json({ alreadyDone: true, assessment: { ...mapAssessment(latest), paymentId: "institution", guideUnlocked: true } });
  }
  // Demo school access includes one free assessment. A verified Brainorax
  // retest purchase can still unlock a new attempt for that same student.
  const paidSchoolRetest = user.schoolId && paymentResult.data?.kind === "retest"
    ? paymentResult.data
    : null;
  const unusedPay = institutionAccess.demoOnly ? paidSchoolRetest : paymentResult.data;
  let assessment: Assessment;

  if (institutionAccess.demoOnly && latest?.status === "completed" && !unusedPay) {
    return NextResponse.json({
      alreadyDone: true,
      assessment: { ...mapAssessment(latest), paymentId: "institution", guideUnlocked: true },
    });
  }

  if (latest?.status === "in_progress" && (!forceNew || institutionAccess.demoOnly || institutionAccess.approvalRequired)) {
    assessment = mapAssessment(latest);
    if (unusedPay && !latest.payment_id) {
      const guideUnlocked = unusedPay.kind === "combo";
      const { data, error } = await supabase.from("assessments").update({ payment_id: unusedPay.id, guide_unlocked: guideUnlocked }).eq("id", latest.id).eq("user_id", user.id).select("*").single();
      if (error || !data) return NextResponse.json({ error: "Could not link your payment. Please retry." }, { status: 503 });
      const { error: paymentError } = await supabase.from("payments").update({ consumed: true, assessment_id: latest.id }).eq("id", unusedPay.id).eq("user_id", user.id);
      if (paymentError) return NextResponse.json({ error: "Could not finish applying your payment. Please contact support." }, { status: 503 });
      assessment = mapAssessment(data);
    }
  } else if (latest?.status === "completed" && !forceNew && !unusedPay) {
    return NextResponse.json({ alreadyDone: true, assessment: mapAssessment(latest) });
  } else {
    const track = trackFromClass(user.classGrade);
    const allTrackQuestions = ALL_QUESTIONS.filter((question) => question.track === track).map((question) => question.id);
    // Shuffle question order within Module 1 for every track while keeping the
    // module boundary intact. Persist this per-assessment order so refreshes and
    // resumes keep the same questions in the same positions. Preserve the
    // existing randomized order for the remaining school-track questions.
    const questionIds = [
      ...shuffle(allTrackQuestions.slice(0, 20)),
      ...(track === "junior" || track === "senior"
        ? shuffle(allTrackQuestions.slice(20))
        : allTrackQuestions.slice(20)),
    ];
    const assessmentId = id();
    const row = {
      id: assessmentId,
      user_id: user.id,
      track,
      question_ids: questionIds,
      answers: {},
      scores_json: {},
      status: "in_progress",
      current_index: 0,
      payment_id: unusedPay?.id ?? null,
      guide_unlocked: unusedPay?.kind === "combo",
      report: null,
      created_at: iso(),
      completed_at: null,
    };
    const { data, error } = await supabase.from("assessments").insert(row).select("*").single();
    if (error || !data) return NextResponse.json({ error: "Could not start your assessment. Please retry." }, { status: 503 });
    assessment = mapAssessment(data);
    if (unusedPay) {
      const { error: paymentError } = await supabase.from("payments").update({ consumed: true, assessment_id: assessmentId }).eq("id", unusedPay.id).eq("user_id", user.id);
      if (paymentError) return NextResponse.json({ error: "Could not finish applying your payment. Please contact support." }, { status: 503 });
    }
  }

  const questionMap = new Map(ALL_QUESTIONS.map((question) => [question.id, question]));
  const questions = assessment.questionIds.map((questionId) => questionMap.get(questionId)).filter(Boolean);
  const responseAssessment = institutionAccess.allowed
    ? { ...assessment, paymentId: "institution", guideUnlocked: true }
    : assessment;
  return NextResponse.json({ assessment: responseAssessment, questions });
}

function mapAssessment(row: Record<string, unknown>): Assessment {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    track: (row.track ?? "junior") as Assessment["track"],
    status: (row.status ?? "in_progress") as Assessment["status"],
    questionIds: Array.isArray(row.question_ids) ? row.question_ids.map(String) : [],
    answers: row.answers && typeof row.answers === "object" ? row.answers as Record<string, string> : {},
    scoresJson: row.scores_json && typeof row.scores_json === "object" ? row.scores_json as Record<string, number> : {},
    currentIndex: Number(row.current_index ?? 0),
    paymentId: typeof row.payment_id === "string" ? row.payment_id : undefined,
    guideUnlocked: Boolean(row.guide_unlocked),
    report: row.report as Assessment["report"],
    createdAt: String(row.created_at),
    completedAt: typeof row.completed_at === "string" ? row.completed_at : undefined,
  };
}
