import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";

async function principalHasPaidWorkspace(schoolId: string) {
  const { data, error } = await supabase.from("schools").select("status,demo_only,payment_status,subscription_ends_at").eq("id", schoolId).maybeSingle();
  const graceEnd = schoolPlanGraceEndsAt(data?.subscription_ends_at);
  return !error && Boolean(data && data.status === "active" && !data.demo_only && ["paid", "complimentary"].includes(data.payment_status) && (!data.subscription_ends_at || (graceEnd !== null && graceEnd > Date.now())));
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal sign-in required." }, { status: 403 });
  if (!await principalHasPaidWorkspace(user.schoolId)) return NextResponse.json({ error: "Activate a paid plan or complimentary pass before configuring student billing." }, { status: 403 });
  const billingResult = await supabase.from("school_billing_settings").select("student_access_mode,student_payment_method,student_fee_paise,gateway_provider,gateway_key_id,gateway_secret_encrypted").eq("school_id", user.schoolId).maybeSingle();
  const { data, error } = billingResult;
  if (error) return NextResponse.json({ error: "Apply the school billing migration in Supabase, then reload this page." }, { status: 503 });
  return NextResponse.json({ settings: {
    studentAccessMode: data?.student_access_mode || "free",
    studentPaymentMethod: "offline",
    studentFeePaise: data?.student_fee_paise || 0,
    gatewayProvider: "razorpay",
    gatewayKeyId: "",
    gatewayConfigured: false,
    gatewayManagedByPartner: false,
    partnerBrandName: null,
  } });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal sign-in required." }, { status: 403 });
  if (!await principalHasPaidWorkspace(user.schoolId)) return NextResponse.json({ error: "Activate a paid plan or complimentary pass before configuring student billing." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const mode = body.studentAccessMode === "paid" ? "paid" : "free";
  const paymentMethod = "offline";
  const rupees = Number(body.studentFeeRupees || 0);
  if (!Number.isFinite(rupees) || rupees < 0 || rupees > 1_000_000 || (mode === "paid" && rupees < 1)) return NextResponse.json({ error: "Enter a student fee of at least ₹1 for paid access." }, { status: 400 });
  const { error } = await supabase.from("school_billing_settings").upsert({ school_id: user.schoolId, student_access_mode: mode, student_payment_method: paymentMethod, student_fee_paise: mode === "free" ? 0 : Math.round(rupees * 100), updated_at: new Date().toISOString() }, { onConflict: "school_id" });
  if (error) return NextResponse.json({ error: "Could not save school billing settings." }, { status: 503 });
  return NextResponse.json({ ok: true, settings: { studentAccessMode: mode, studentPaymentMethod: paymentMethod, studentFeePaise: mode === "free" ? 0 : Math.round(rupees * 100), gatewayKeyId: "", gatewayConfigured: false, gatewayManagedByPartner: false, partnerBrandName: null } });
}
