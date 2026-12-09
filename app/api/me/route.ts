import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import type { Assessment, Payment, Payout, Referral, Track, User } from "@/lib/types";
import {
  WITHDRAW_MIN_REFERRALS,
  WITHDRAW_MIN_WALLET,
  generateReferralCode,
  trackFromClass,
  retryReferralCodeCollision,
} from "@/lib/referral";
import { recordReferralReward } from "@/lib/referral-rewards";
import { getInstitutionGuideAccess, getInstitutionAssessmentAccess } from "@/lib/school-access";
import { getSchoolCustomDomainContext } from "@/lib/school-custom-domain-context";
import { withRouteTiming } from "@/lib/route-timing";
import { ALL_QUESTIONS } from "@/lib/questions";
import { computeReport } from "@/lib/report";

async function ensureCompletedAssessmentReport(assessment?: Assessment): Promise<Assessment | undefined> {
  if (!assessment || assessment.status !== "completed" || assessment.report) return assessment;
  try {
    const report = computeReport(assessment, ALL_QUESTIONS);
    const { data, error } = await supabase.from("assessments").update({ report })
      .eq("id", assessment.id).eq("user_id", assessment.userId).eq("status", "completed")
      .select("*").maybeSingle();
    if (error) console.error("Could not persist recovered assessment report:", error.message);
    return data ? mapAssessment(data) : { ...assessment, report };
  } catch (error) {
    console.error("Could not recover completed assessment report:", error);
    return assessment;
  }
}

export const GET = withRouteTiming("account.me", async (request: NextRequest, timer) => {
  const domainContext = await timer.measure("custom_domain", () => getSchoolCustomDomainContext(request));
  if (domainContext.error) return NextResponse.json({ error: "Could not verify this school domain." }, { status: 503 });

  const user = await timer.measure("session", getSessionUser);

  if (domainContext.school && (!domainContext.school.domain_verified
    || !user
    || !["student", "school", "teacher"].includes(user.role)
    || user.schoolId !== domainContext.school.id)) {
    return NextResponse.json({ user: null });
  }

  if (!user) {
    return NextResponse.json({ user: null });
  }

  const schoolStudent = Boolean(user.schoolId && user.role === "student");
  const accountUser = schoolStudent
    ? { ...user, referralCode: "", referredByCode: undefined, walletBalance: 0, referralCount: 0, pendingReferrals: 0 }
    : user;

  if (request.nextUrl.searchParams.get("view") === "identity") {
    return NextResponse.json({ user: accountUser });
  }

  if (request.nextUrl.searchParams.get("view") === "dashboard") {
    const columns = "id,user_id,track,status,question_ids,answers,scores_json,current_index,payment_id,guide_unlocked,created_at,completed_at";
    if (schoolStudent) {
      const schoolAccess = await timer.measure("school_access", () => getInstitutionAssessmentAccess(user));
      if (schoolAccess.error) return NextResponse.json({ error: "Could not verify your school access." }, { status: 503 });
      const assessmentResult = schoolAccess.allowed
        ? await timer.measure("assessment_snapshot", () => supabase.from("assessments").select(columns).eq("user_id", user.id).eq("track", trackFromClass(user.classGrade)).order("created_at", { ascending: false }))
        : { data: null, error: null };
      if (assessmentResult.error) return NextResponse.json({ error: "Could not load your assessment status." }, { status: 503 });
      const schoolAssessments = (assessmentResult.data || []).map(mapAssessment);
      const studentAssessment = schoolAssessments.find((item) => item.track === trackFromClass(user.classGrade));
      if (studentAssessment && schoolAccess.allowed) { studentAssessment.paymentId = "institution"; studentAssessment.guideUnlocked = true; }
      return NextResponse.json({
        user: accountUser,
        assessment: studentAssessment,
        studentAssessment,
        pendingApproval: Boolean(schoolAccess.pendingApproval),
        hasCompletedAssessment: studentAssessment?.status === "completed",
        unusedCredit: false,
        track: trackFromClass(user.classGrade),
        referrals: [],
        referralSummary: { signups: 0, testsCompleted: 0, booksPurchased: 0, rewardsCredited: 0 },
      });
    }

    const [assessmentResult, paymentResult] = await timer.measure("dashboard_snapshot", () => Promise.all([
      supabase.from("assessments").select(columns).eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("payments").select("id").eq("user_id", user.id).eq("status", "success").eq("consumed", false).in("kind", ["assessment", "retest", "combo"]).limit(1).maybeSingle(),
    ]));
    if (assessmentResult.error || paymentResult.error) return NextResponse.json({ error: "Could not load your dashboard status." }, { status: 503 });
    const latestAssessment = assessmentResult.data ? mapAssessment(assessmentResult.data) : undefined;
    const assessment = latestAssessment && ["parents", "jobseeker"].includes(latestAssessment.track) ? undefined : latestAssessment;
    return NextResponse.json({
      user: accountUser,
      assessment,
      hasCompletedAssessment: assessment?.status === "completed",
      unusedCredit: Boolean(paymentResult.data),
      track: trackFromClass(user.classGrade),
      referrals: [],
      referralSummary: { signups: 0, testsCompleted: 0, booksPurchased: 0, rewardsCredited: 0 },
      canWithdraw: user.referralCount >= WITHDRAW_MIN_REFERRALS && user.walletBalance >= WITHDRAW_MIN_WALLET,
    });
  }

  // The guide page needs only the signed-in profile and latest result. Avoid
  // loading wallet, referral, and payment history just to display the booklet.
  if (request.nextUrl.searchParams.get("view") === "guide") {
    const guideAccess = user.schoolId && user.role === "student" ? await getInstitutionGuideAccess(user) : null;
    if (guideAccess?.error) return NextResponse.json({ error: "Could not verify your institution access." }, { status: 503 });
    if (guideAccess && !guideAccess.allowed) {
      // Keep an authenticated learner on the guide page with a useful access
      // message. A 403 here made the client discard the signed-in profile and
      // fall back to a sign-in screen, which looked like a password reset.
      return NextResponse.json({
        user: accountUser,
        accessNotice: "Your school guidebook access is currently unavailable. Please contact your school administrator.",
      });
    }
    const requestedAssessmentId = request.nextUrl.searchParams.get("assessmentId")?.trim() || "";
    let assessmentQuery = supabase.from("assessments").select("*").eq("user_id", user.id).eq("status", "completed");
    if (schoolStudent && !requestedAssessmentId) assessmentQuery = assessmentQuery.eq("track", trackFromClass(user.classGrade));
    const { data, error } = requestedAssessmentId
      ? await assessmentQuery.eq("id", requestedAssessmentId).maybeSingle()
      : await assessmentQuery.order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) return NextResponse.json({ error: "Could not load your guide. Please try again." }, { status: 503 });
    const mappedGuideAssessment = data ? mapAssessment(data) : undefined;
    if (mappedGuideAssessment && ["parents", "jobseeker"].includes(mappedGuideAssessment.track)) return NextResponse.json({ user: accountUser, assessment: undefined });
    const assessment = await ensureCompletedAssessmentReport(mappedGuideAssessment);
    if (assessment && guideAccess?.allowed) { assessment.paymentId = "institution"; assessment.guideUnlocked = true; }
    return NextResponse.json({ user: accountUser, assessment });
  }

  // School learners do not use referral, wallet, payout, or personal-payment
  // history. Avoid fetching those tables on every dashboard refresh. Resolve
  // their assessment and school entitlements concurrently instead of in series.
  if (schoolStudent) {
    const dashboardAssessmentColumns = "id,user_id,track,status,created_at,completed_at,payment_id,guide_unlocked,current_index,question_ids,answers,report";
    const requestedAssessmentId = request.nextUrl.searchParams.get("assessmentId")?.trim() || "";
    let dashboardAssessmentQuery = supabase.from("assessments").select(dashboardAssessmentColumns).eq("user_id", user.id);
    if (requestedAssessmentId) dashboardAssessmentQuery = dashboardAssessmentQuery.eq("id", requestedAssessmentId);
    else dashboardAssessmentQuery = dashboardAssessmentQuery.eq("track", trackFromClass(user.classGrade));
    const [assessmentResult, completedResult, schoolAccess, guideAccess] = await timer.measure("school_dashboard_data", () => Promise.all([
      dashboardAssessmentQuery.order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("assessments").select(dashboardAssessmentColumns).eq("user_id", user.id).eq("track", trackFromClass(user.classGrade)).eq("status", "completed").order("completed_at", { ascending: false }).limit(1).maybeSingle(),
      getInstitutionAssessmentAccess(user),
      getInstitutionGuideAccess(user),
    ]));
    if (assessmentResult.error || completedResult.error) return NextResponse.json({ error: "Could not load your account. Please try again." }, { status: 503 });
    if (guideAccess.error) return NextResponse.json({ error: "Could not verify your institution guidebook access." }, { status: 503 });
    const latestAssessment = assessmentResult.data ? mapAssessment(assessmentResult.data) : undefined;
    const completedAssessment = completedResult.data ? mapAssessment(completedResult.data) : undefined;
    let assessment: Assessment | undefined = (schoolAccess.allowed || guideAccess.allowed) && !schoolAccess.error && !guideAccess.error ? latestAssessment : undefined;
    if (!requestedAssessmentId && guideAccess.allowed && (!assessment || assessment.status !== "completed" || !assessment.report)) {
      assessment = completedAssessment;
    }
    assessment = await ensureCompletedAssessmentReport(assessment);
    if (assessment && (schoolAccess.allowed || guideAccess.allowed)) {
      assessment.paymentId = "institution";
      assessment.guideUnlocked = true;
    }
    const hasCompletedAssessment = Boolean(completedAssessment);
    return NextResponse.json({
      user: accountUser,
      assessment,
      pendingApproval: Boolean(schoolAccess.pendingApproval),
      referrals: [],
      payments: [],
      payouts: [],
      referrerName: undefined,
      unusedCredit: false,
      hasCompletedAssessment,
      track: trackFromClass(user.classGrade),
      canWithdraw: false,
      referralSummary: { signups: 0, testsCompleted: 0, booksPurchased: 0, rewardsCredited: 0 },
    });
  }

  // Keep this endpoint scoped to the current account. The old withDb path read
  // every table (including every student's assessment answers) for each visit.
  const [userResult, assessmentsResult, paymentsResult, referralsResult, payoutsResult] = await timer.measure("personal_dashboard_data", () => Promise.all([
    supabase.from("users").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("assessments").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("payments").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("referrals").select("*").eq("referrer_user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("payouts").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]));

  const firstError = [userResult, assessmentsResult, paymentsResult, referralsResult, payoutsResult].find((result) => result.error)?.error;
  if (firstError) return NextResponse.json({ error: "Could not load your account. Please try again." }, { status: 503 });

  const row = userResult.data;
  const dbUser: User = row ? {
    ...user,
    id: row.id,
    name: row.name,
    phone: row.phone,
    whatsapp: row.whatsapp ?? undefined,
    classGrade: row.class_grade,
    email: row.email ?? undefined,
    schoolName: row.school_name ?? undefined,
    city: row.city ?? undefined,
    role: row.role,
    referralCode: row.referral_code ?? "",
    referredByCode: row.referred_by_code ?? undefined,
    walletBalance: Number(row.wallet_balance ?? 0),
    referralCount: Number(row.referral_count ?? 0),
    pendingReferrals: Number(row.pending_referrals ?? 0),
    deviceId: row.device_id ?? undefined,
    schoolId: row.school_id ?? undefined,
    createdAt: row.created_at,
  } : user;
  const schoolAccess = user.schoolId && user.role === "student" ? await getInstitutionAssessmentAccess(user) : null;
  if (schoolAccess?.error && !schoolStudent) return NextResponse.json({ error: "Could not verify your institution access." }, { status: 503 });
  const assessments = schoolAccess && (!schoolAccess.allowed || schoolAccess.error) ? [] : (assessmentsResult.data ?? []).map(mapAssessment);
  const payments = (paymentsResult.data ?? []).map((item): Payment => ({
    id: item.id, userId: item.user_id, assessmentId: item.assessment_id ?? "", amount: Number(item.amount),
    status: item.status, kind: item.kind ?? "assessment", razorpayId: item.razorpay_id ?? undefined,
    upiId: item.upi_id ?? undefined,
    consumed: Boolean(item.consumed), createdAt: item.created_at,
  }));
  const referrals = (referralsResult.data ?? []).map((item): Referral => ({
    id: item.id, referrerUserId: item.referrer_user_id, referredUserId: item.referred_user_id,
    status: item.status, amount: Number(item.amount ?? 19), source: item.source ?? "legacy",
    createdAt: item.created_at, paidAt: item.paid_at ?? undefined,
  }));
  const payouts = (payoutsResult.data ?? []).map((item): Payout => ({
    id: item.id, userId: item.user_id, amount: Number(item.amount), upiId: item.upi_id,
    status: item.status, requestAt: item.request_at ?? item.created_at, payBeforeAt: item.pay_before_at ?? item.created_at,
  }));
  const requestedAssessmentId = request.nextUrl.searchParams.get("assessmentId")?.trim() || "";
  let assessment = requestedAssessmentId
    ? assessments.find((item) => item.id === requestedAssessmentId)
    : schoolStudent ? assessments.find((item) => item.track === trackFromClass(user.classGrade)) : assessments.find((item) => item.track !== "parents" && item.track !== "jobseeker");
  if (assessment && ["parents", "jobseeker"].includes(assessment.track)) assessment = undefined;
  assessment = await ensureCompletedAssessmentReport(assessment);
  const schoolGuideAccess = schoolStudent ? await getInstitutionGuideAccess(user) : null;
  if (schoolGuideAccess?.error) return NextResponse.json({ error: "Could not verify your institution guidebook access." }, { status: 503 });
  if (!requestedAssessmentId && schoolStudent && schoolGuideAccess?.allowed && (!assessment || assessment.status !== "completed" || !assessment.report)) {
    const { data: completedGuide, error: guideError } = await supabase.from("assessments").select("*")
      .eq("user_id", user.id).eq("track", trackFromClass(user.classGrade)).eq("status", "completed").not("report", "is", null)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (guideError) return NextResponse.json({ error: "Could not load your completed school guidebook." }, { status: 503 });
    if (completedGuide) assessment = mapAssessment(completedGuide);
  }
  if (assessment && schoolAccess?.allowed) { assessment.paymentId = "institution"; assessment.guideUnlocked = true; }
  if (assessment?.status === "completed" && assessment.report && schoolGuideAccess?.allowed) {
    assessment.paymentId = "institution";
    assessment.guideUnlocked = true;
  }
  const hasCompletedAssessment = Boolean(assessment?.status === "completed" && assessment.report)
    || assessments.some((item) => item.track !== "parents" && item.track !== "jobseeker" && item.status === "completed" && Boolean(item.report));

  // Retry any reward whose payment was captured but whose RPC request briefly failed.
  for (const payment of schoolStudent ? [] : payments) {
    if (payment.status !== "success" || payment.amount <= 0 || !["guide", "combo"].includes(payment.kind)) continue;
    const code = dbUser.referredByCode;
    if (!code) continue;
    try {
      await recordReferralReward({
        referredUserId: dbUser.id,
        referralCode: code,
        source: "book_purchase",
        upiId: payment.upiId,
      });
    } catch (error) {
      console.error("Referral reward retry pending:", error);
    }
  }

  // Keep legacy referral-code creation behavior, while fetching only this small column.
  if (!schoolStudent && hasCompletedAssessment && !dbUser.referralCode) {
    dbUser.referralCode = await retryReferralCodeCollision(async () => {
      const { data: codeRows, error: readError } = await supabase.from("users").select("referral_code").not("referral_code", "is", null);
      if (readError) throw new Error(readError.message);
      const existingCodes = new Set((codeRows ?? []).map((item) => item.referral_code).filter(Boolean));
      const candidate = generateReferralCode(dbUser.name, existingCodes);
      const { data: updatedUser, error: updateError } = await supabase
        .from("users")
        .update({ referral_code: candidate })
        .eq("id", user.id)
        .is("referral_code", null)
        .select("referral_code")
        .maybeSingle();
      if (updateError) throw new Error(updateError.message);
      if (updatedUser?.referral_code) return updatedUser.referral_code;
      const { data: latestUser, error: latestError } = await supabase
        .from("users")
        .select("referral_code")
        .eq("id", user.id)
        .maybeSingle();
      if (latestError) throw new Error(latestError.message);
      return latestUser?.referral_code || candidate;
    });
  }

  const referredIds = [...new Set(referrals.map((item) => item.referredUserId))];
  const [referredUsersResult, referredAssessmentsResult, referredPaymentsResult] = referredIds.length ? await Promise.all([
    supabase.from("users").select("id,name,phone").in("id", referredIds),
    supabase.from("assessments").select("user_id,status,report").in("user_id", referredIds),
    supabase.from("payments").select("user_id,amount,status,kind,created_at").in("user_id", referredIds),
  ]) : [{ data: [] }, { data: [] }, { data: [] }];
  const referredUsers = new Map((referredUsersResult.data ?? []).map((item) => [item.id, item]));
  const referredAssessments = referredAssessmentsResult.data ?? [];
  const referredPayments = referredPaymentsResult.data ?? [];
  const enrichedReferrals = referrals.map((referral) => {
    const referredUser = referredUsers.get(referral.referredUserId);
    const guidePayment = referredPayments.find((payment) => payment.user_id === referral.referredUserId && payment.status === "success" && Number(payment.amount) > 0 && (payment.kind === "guide" || payment.kind === "combo"));
    return {
      ...referral,
      referredUserName: referredUser?.name || "Student",
      referredUserPhoneLast4: referredUser?.phone?.slice(-4) || "",
      testCompleted: referredAssessments.some((item) => item.user_id === referral.referredUserId && item.status === "completed" && Boolean(item.report)),
      bookPurchased: Boolean(guidePayment),
      bookPurchasedAt: guidePayment?.created_at,
    };
  });
  const referrerResult = !schoolStudent && dbUser.referredByCode
    ? await supabase.from("users").select("name").eq("referral_code", dbUser.referredByCode).maybeSingle()
    : { data: null };
  const safeUser = schoolStudent
    ? { ...dbUser, referralCode: "", referredByCode: undefined, walletBalance: 0, referralCount: 0, pendingReferrals: 0 }
    : { ...dbUser, referralCode: hasCompletedAssessment ? dbUser.referralCode : "" };
  const unusedCredit = !schoolStudent && payments.some((payment) => payment.status === "success" && !payment.consumed && ["assessment", "retest", "combo"].includes(payment.kind));
  const canWithdraw = !schoolStudent && dbUser.referralCount >= WITHDRAW_MIN_REFERRALS && dbUser.walletBalance >= WITHDRAW_MIN_WALLET;
  const referralSummary = {
    signups: schoolStudent ? 0 : enrichedReferrals.filter((referral) => referral.source === "registration").length,
    testsCompleted: schoolStudent ? 0 : enrichedReferrals.filter((referral) => referral.testCompleted).length,
    booksPurchased: schoolStudent ? 0 : enrichedReferrals.filter((referral) => referral.bookPurchased).length,
    rewardsCredited: schoolStudent ? 0 : enrichedReferrals.reduce((total, referral) => total + (referral.status === "paid" ? referral.amount : 0), 0),
  };

  return NextResponse.json({
    user: safeUser, assessment, referrals: schoolStudent ? [] : enrichedReferrals, payments, payouts: schoolStudent ? [] : payouts,
    referrerName: referrerResult.data?.name, unusedCredit, hasCompletedAssessment,
    track: trackFromClass(dbUser.classGrade), canWithdraw, referralSummary,
  });
});

function mapAssessment(item: Record<string, unknown>): Assessment {
  return {
    id: String(item.id), userId: String(item.user_id), track: (item.track ?? "junior") as Track,
    status: (item.status ?? "in_progress") as Assessment["status"],
    questionIds: Array.isArray(item.question_ids) ? item.question_ids as string[] : [],
    answers: item.answers && typeof item.answers === "object" ? item.answers as Record<string, string> : {},
    scoresJson: item.scores_json && typeof item.scores_json === "object" ? item.scores_json as Record<string, number> : {},
    currentIndex: Number(item.current_index ?? 0), paymentId: typeof item.payment_id === "string" ? item.payment_id : undefined,
    guideUnlocked: Boolean(item.guide_unlocked), report: (item.report ?? undefined) as Assessment["report"],
    createdAt: String(item.created_at), completedAt: typeof item.completed_at === "string" ? item.completed_at : undefined,
  };
}
