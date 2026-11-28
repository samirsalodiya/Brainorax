import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { getSchoolWorkspaceAccess, getInstitutionAssessmentAccess } from "@/lib/school-access";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "student" || !user.schoolId) return NextResponse.json({ required: false });
  const workspace = await getSchoolWorkspaceAccess(user.schoolId);
  if (!workspace.allowed) return NextResponse.json({ error: "Your school trial or plan has expired. Contact your principal." }, { status: 403 });
  const assessmentAccess = await getInstitutionAssessmentAccess(user);
  if (assessmentAccess.error) return NextResponse.json({ error: "Could not check your school access." }, { status: 503 });
  const { data: completedAssessment, error: assessmentError } = await supabase.from("assessments").select("id").eq("user_id", user.id).eq("status", "completed").not("report", "is", null).limit(1).maybeSingle();
  if (assessmentError) return NextResponse.json({ error: "Could not check your assessment status." }, { status: 503 });
  const assessmentComplete = Boolean(completedAssessment);
  if (assessmentAccess.allowed) return NextResponse.json({ required: false, paid: true, assessmentComplete, grace: Boolean(assessmentAccess.inRenewalGrace) });
  const { data: school } = await supabase.from("schools").select("demo_only").eq("id", user.schoolId).maybeSingle();
  if (school?.demo_only) return NextResponse.json({ required: false, paid: true, assessmentComplete, trial: true });
  const { data: student } = await supabase.from("users").select("school_payment_method").eq("id", user.id).maybeSingle();
  const { data: settings, error } = await supabase.from("school_billing_settings").select("student_access_mode,student_payment_method,student_fee_paise,gateway_key_id").eq("school_id", user.schoolId).maybeSingle();
  if (error) return NextResponse.json({ error: "School billing database setup is required." }, { status: 503 });
  if (!settings || settings.student_access_mode === "free") return NextResponse.json({ required: false, paid: true, assessmentComplete });
  const { data: paidRow, error: paymentError } = await supabase.from("school_student_access_payments").select("id").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("status", "paid").or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`).limit(1).maybeSingle();
  if (paymentError) return NextResponse.json({ error: "Could not check student payment status." }, { status: 503 });
  const paymentMethod = student?.school_payment_method || "razorpay";
  const paid = Boolean(paidRow);
  const previewActive = !paid && Boolean(assessmentAccess.previewActive);
  return NextResponse.json({ required: true, paid, previewActive, previewExpiresAt: previewActive ? assessmentAccess.previewExpiresAt : null, assessmentComplete, amountPaise: settings.student_fee_paise, keyId: settings.gateway_key_id || null, paymentMethod });
}
