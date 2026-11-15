import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { encryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";

async function principalHasPaidWorkspace(schoolId: string) {
  const { data, error } = await supabase.from("schools").select("status,demo_only,payment_status,subscription_ends_at").eq("id", schoolId).maybeSingle();
  const graceEnd = schoolPlanGraceEndsAt(data?.subscription_ends_at);
  return !error && Boolean(data && data.status === "active" && !data.demo_only && ["paid", "complimentary"].includes(data.payment_status) && (!data.subscription_ends_at || (graceEnd !== null && graceEnd > Date.now())));
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal sign-in required." }, { status: 403 });
  if (!await principalHasPaidWorkspace(user.schoolId)) return NextResponse.json({ error: "Activate a paid plan or complimentary pass before configuring student billing." }, { status: 403 });
  const [inheritance, billingResult] = await Promise.all([
    getPartnerSchoolInheritance(user.schoolId),
    supabase.from("school_billing_settings").select("student_access_mode,student_payment_method,student_fee_paise,gateway_provider,gateway_key_id,gateway_secret_encrypted").eq("school_id", user.schoolId).maybeSingle(),
  ]);
  const { data, error } = billingResult;
  if (error) return NextResponse.json({ error: "Apply the school billing migration in Supabase, then reload this page." }, { status: 503 });
  const inheritedGatewayConfigured = Boolean(inheritance?.gatewayKeyId && inheritance.gatewaySecretEncrypted);
  return NextResponse.json({ settings: {
    studentAccessMode: data?.student_access_mode || "free",
    studentPaymentMethod: data?.student_payment_method || "razorpay",
    studentFeePaise: data?.student_fee_paise || 0,
    gatewayProvider: "razorpay",
    gatewayKeyId: inheritance?.gatewayKeyId || data?.gateway_key_id || "",
    gatewayConfigured: inheritance ? inheritedGatewayConfigured : Boolean(data?.gateway_key_id && data?.gateway_secret_encrypted),
    gatewayManagedByPartner: Boolean(inheritance),
    partnerBrandName: inheritance?.brandName || null,
  } });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal sign-in required." }, { status: 403 });
  if (!await principalHasPaidWorkspace(user.schoolId)) return NextResponse.json({ error: "Activate a paid plan or complimentary pass before configuring student billing." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const mode = body.studentAccessMode === "paid" ? "paid" : "free";
  const paymentMethod = ["offline", "both"].includes(body.studentPaymentMethod) ? body.studentPaymentMethod : "razorpay";
  const rupees = Number(body.studentFeeRupees || 0);
  const keyId = String(body.gatewayKeyId || "").trim();
  const secret = String(body.gatewaySecret || "").trim();
  const inheritance = await getPartnerSchoolInheritance(user.schoolId);
  if (!Number.isFinite(rupees) || rupees < 0 || rupees > 1_000_000 || (mode === "paid" && rupees < 1)) return NextResponse.json({ error: "Enter a student fee of at least ₹1 for paid access." }, { status: 400 });
  if (inheritance && mode === "paid" && paymentMethod !== "offline" && (!inheritance.gatewayKeyId || !inheritance.gatewaySecretEncrypted)) {
    return NextResponse.json({ error: "Your partner has not configured its Razorpay gateway yet. Ask the partner to add it before enabling online student payments." }, { status: 409 });
  }
  if (inheritance && (keyId || secret)) return NextResponse.json({ error: "This partner-managed school automatically uses the partner's Razorpay gateway. School gateway credentials cannot be changed here." }, { status: 403 });
  if (!inheritance && mode === "paid" && paymentMethod !== "offline" && (!keyId || (!secret && !body.gatewaySecretSaved))) return NextResponse.json({ error: "Online student payments need the school's Razorpay Key ID and Key Secret." }, { status: 400 });
  let encrypted: string | undefined;
  if (secret) {
    try { encrypted = encryptSchoolGatewaySecret(secret); }
    catch (cause) { return NextResponse.json({ error: cause instanceof Error ? cause.message : "Gateway encryption is not configured on the server." }, { status: 503 }); }
  }
  const { data: previous, error: readError } = await supabase.from("school_billing_settings").select("gateway_secret_encrypted,gateway_key_id").eq("school_id", user.schoolId).maybeSingle();
  if (readError) return NextResponse.json({ error: "Apply the school billing migration in Supabase, then retry." }, { status: 503 });
  const gatewayKeyId = inheritance ? null : keyId || previous?.gateway_key_id || null;
  const gatewaySecret = inheritance ? null : encrypted || previous?.gateway_secret_encrypted || null;
  if (!inheritance && mode === "paid" && paymentMethod !== "offline" && (!gatewayKeyId || !gatewaySecret)) return NextResponse.json({ error: "Configure the school's Razorpay credentials before enabling online student payments." }, { status: 400 });
  const { error } = await supabase.from("school_billing_settings").upsert({ school_id: user.schoolId, student_access_mode: mode, student_payment_method: paymentMethod, student_fee_paise: mode === "free" ? 0 : Math.round(rupees * 100), gateway_provider: "razorpay", gateway_key_id: gatewayKeyId, gateway_secret_encrypted: gatewaySecret, updated_at: new Date().toISOString() }, { onConflict: "school_id" });
  if (error) return NextResponse.json({ error: "Could not save school billing settings." }, { status: 503 });
  return NextResponse.json({ ok: true, settings: { studentAccessMode: mode, studentPaymentMethod: paymentMethod, studentFeePaise: mode === "free" ? 0 : Math.round(rupees * 100), gatewayKeyId: inheritance?.gatewayKeyId || gatewayKeyId, gatewayConfigured: inheritance ? Boolean(inheritance.gatewayKeyId && inheritance.gatewaySecretEncrypted) : Boolean(gatewayKeyId && gatewaySecret), gatewayManagedByPartner: Boolean(inheritance), partnerBrandName: inheritance?.brandName || null } });
}
