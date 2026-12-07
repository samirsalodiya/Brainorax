import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { id, iso } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { getInstitutionAssessmentAccess } from "@/lib/school-access";
import { ALL_QUESTIONS } from "@/lib/questions";
import { trackFromClass } from "@/lib/referral";
import { withRouteTiming } from "@/lib/route-timing";
import type { Assessment } from "@/lib/types";

const QUESTIONS_PER_CHUNK = 3;

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const POST = withRouteTiming("assessment.start", async (req: NextRequest, timer) => {
  const user = await timer.measure("session", getSessionUser);
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const clientUser = { id: user.id, name: user.name, classGrade: user.classGrade, role: user.role, schoolId: user.schoolId, schoolName: user.schoolName };
  if (user.role !== "student") return NextResponse.json({ user: clientUser, error: "Assessment access is available to student accounts only." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const forceNew = Boolean(body.forceNew);
  if (body.track && body.track !== "parents" && body.track !== "student") return NextResponse.json({ error: "Choose a valid assessment." }, { status: 400 });
  if (user.schoolId && !body.track) return NextResponse.json({ user: clientUser, chooseAssessment: true });
  const institutionAccess = await timer.measure("school_access", () => getInstitutionAssessmentAccess(user));
  if (institutionAccess.error) return NextResponse.json({ user: clientUser, error: "Could not verify your institution assessment access." }, { status: 503 });
  if (user.schoolId && !institutionAccess.allowed) return NextResponse.json({ user: clientUser, error: institutionAccess.paymentRequired ? "Pay your school's student access fee from your dashboard to unlock this assessment." : "This assessment category is not enabled for your institution, or its workspace is paused." }, { status: 403 });
  const parentAssessmentRequested = body.track === "parents" && Boolean(user.schoolId);
  if (body.track === "parents" && !user.schoolId) return NextResponse.json({ error: "Parent test selection is only available through your school dashboard." }, { status: 403 });
  const track = parentAssessmentRequested ? "parents" : trackFromClass(user.classGrade);
  if (parentAssessmentRequested) {
    const studentTrack = trackFromClass(user.classGrade);
    const { data: completedStudentAssessment, error: prerequisiteError } = await timer.measure("student_assessment_prerequisite", () => supabase
      .from("assessments")
      .select("id")
      .eq("user_id", user.id)
      .eq("track", studentTrack)
      .eq("status", "completed")
      .limit(1)
      .maybeSingle());
    if (prerequisiteError) return NextResponse.json({ error: "Could not verify your student assessment status." }, { status: 503 });
    if (!completedStudentAssessment) return NextResponse.json({ error: "Complete your student assessment before starting the parent assessment." }, { status: 403 });
  }
  const [latestResult, paymentResult] = await timer.measure("assessment_lookup", () => Promise.all([
    supabase.from("assessments").select("*").eq("user_id", user.id).eq("track", track).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("payments").select("*").eq("user_id", user.id).eq("status", "success").eq("consumed", false).in("kind", ["assessment", "retest", "combo"]).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]));

  if (latestResult.error || paymentResult.error) {
    return NextResponse.json({ user: clientUser, error: "Could not load your assessment. Please try again." }, { status: 503 });
  }

  const latest = latestResult.data;
  if (parentAssessmentRequested && latest?.status === "completed") {
    return NextResponse.json({ user: clientUser, alreadyDone: true, assessment: { ...mapAssessment(latest), paymentId: "institution", guideUnlocked: true } });
  }
  if (institutionAccess.approvalRequired && latest?.status === "completed") {
    return NextResponse.json({ user: clientUser, alreadyDone: true, assessment: { ...mapAssessment(latest), paymentId: "institution", guideUnlocked: true } });
  }
  // Demo school access includes one free assessment. A verified Brainorax
  // retest purchase can still unlock a new attempt for that same student.
  const paidSchoolRetest = user.schoolId && paymentResult.data?.kind === "retest"
    ? paymentResult.data
    : null;
  const unusedPay = parentAssessmentRequested ? null : institutionAccess.demoOnly ? paidSchoolRetest : paymentResult.data;
  let assessment: Assessment;

  if (institutionAccess.demoOnly && latest?.status === "completed" && !unusedPay) {
    return NextResponse.json({
      user: clientUser,
      alreadyDone: true,
      assessment: { ...mapAssessment(latest), paymentId: "institution", guideUnlocked: true },
    });
  }

  if (latest?.status === "in_progress" && (!forceNew || institutionAccess.demoOnly || institutionAccess.approvalRequired)) {
    assessment = mapAssessment(latest);
    if (track === "parents" && assessment.questionIds.length !== 60) {
      const questionIds = ALL_QUESTIONS.filter((question) => question.track === "parents").map((question) => question.id);
      const answers = Object.fromEntries(Object.entries(assessment.answers).filter(([questionId]) => questionIds.includes(questionId)));
      let currentIndex = 0;
      while (currentIndex < questionIds.length && Object.hasOwn(answers, questionIds[currentIndex])) currentIndex += 1;
      const { data, error } = await supabase.from("assessments").update({ question_ids: questionIds, answers, current_index: currentIndex }).eq("id", assessment.id).eq("user_id", user.id).select("*").single();
      if (error || !data) return NextResponse.json({ error: "Could not update your parent assessment. Please retry." }, { status: 503 });
      assessment = mapAssessment(data);
    }
    if (unusedPay && !latest.payment_id) {
      const guideUnlocked = unusedPay.kind === "combo";
      const { data, error } = await supabase.from("assessments").update({ payment_id: unusedPay.id, guide_unlocked: guideUnlocked }).eq("id", latest.id).eq("user_id", user.id).select("*").single();
      if (error || !data) return NextResponse.json({ error: "Could not link your payment. Please retry." }, { status: 503 });
      const { error: paymentError } = await supabase.from("payments").update({ consumed: true, assessment_id: latest.id }).eq("id", unusedPay.id).eq("user_id", user.id);
      if (paymentError) return NextResponse.json({ error: "Could not finish applying your payment. Please contact support." }, { status: 503 });
      assessment = mapAssessment(data);
    }
  } else if (latest?.status === "completed" && !forceNew && !unusedPay) {
    const completedAssessment = mapAssessment(latest);
    if (parentAssessmentRequested && institutionAccess.allowed) { completedAssessment.paymentId = "institution"; completedAssessment.guideUnlocked = true; }
    return NextResponse.json({ user: clientUser, alreadyDone: true, assessment: completedAssessment });
  } else {
    const allTrackQuestions = ALL_QUESTIONS.filter((question) => question.track === track).map((question) => question.id);
    // Shuffle question order within Module 1 for every track while keeping the
    // module boundary intact. Persist this per-assessment order so refreshes and
    // resumes keep the same questions in the same positions. Preserve the
    // existing randomized order for the remaining school-track questions.
    const firstModuleSize = track === "parents" ? 10 : 20;
    const questionIds = [
      ...shuffle(allTrackQuestions.slice(0, firstModuleSize)),
      ...(track === "junior" || track === "senior"
        ? shuffle(allTrackQuestions.slice(firstModuleSize))
        : allTrackQuestions.slice(firstModuleSize)),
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

  const questionOffset = Math.floor(assessment.currentIndex / QUESTIONS_PER_CHUNK) * QUESTIONS_PER_CHUNK;
  const questionMap = new Map(ALL_QUESTIONS.map((question) => [question.id, question]));
  const questions = assessment.questionIds
    .slice(questionOffset, questionOffset + QUESTIONS_PER_CHUNK)
    .map((questionId) => questionMap.get(questionId))
    .filter(Boolean);
  const responseAssessment = institutionAccess.allowed
    ? { ...assessment, paymentId: "institution", guideUnlocked: true }
    : assessment;
  return NextResponse.json({ user: clientUser, assessment: responseAssessment, questionOffset, questions });
});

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
