import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { getSchoolWorkspaceAccess } from "@/lib/school-access";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";

export async function POST() {
  const user = await getSessionUser();
  if (!user || user.role !== "student" || !user.schoolId) return NextResponse.json({ error: "School student sign-in required." }, { status: 401 });
  const workspace = await getSchoolWorkspaceAccess(user.schoolId);
  if (!workspace.allowed) return NextResponse.json({ error: "This school workspace is not active." }, { status: 403 });
  const [{ data: settings, error }, { data: existing, error: paidError }, inheritance] = await Promise.all([
    supabase.from("school_billing_settings").select("student_access_mode,student_payment_method,student_fee_paise,gateway_key_id,gateway_secret_encrypted").eq("school_id", user.schoolId).maybeSingle(),
    supabase.from("school_student_access_payments").select("id").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("status", "paid").or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`).limit(1).maybeSingle(),
    getPartnerSchoolInheritance(user.schoolId),
  ]);
  if (error || paidError) return NextResponse.json({ error: "School billing database setup is required." }, { status: 503 });
  if (!settings || settings.student_access_mode !== "paid") return NextResponse.json({ error: "This school has enabled free student access." }, { status: 409 });
  if (!["razorpay", "both"].includes(settings.student_payment_method || "razorpay")) return NextResponse.json({ error: "Your school has selected offline payments. Enter the one-time code given by your principal." }, { status: 409 });
  if (existing) return NextResponse.json({ error: "Student access is already active." }, { status: 409 });
  const gatewayKeyId = inheritance ? inheritance.gatewayKeyId : settings.gateway_key_id;
  const gatewaySecretEncrypted = inheritance ? inheritance.gatewaySecretEncrypted : settings.gateway_secret_encrypted;
  if (!gatewayKeyId || !gatewaySecretEncrypted) return NextResponse.json({ error: inheritance ? "The partner payment gateway is not configured." : "The school payment gateway is not configured." }, { status: 503 });
  try {
    const secret = decryptSchoolGatewaySecret(gatewaySecretEncrypted);
    const razorpay = new Razorpay({ key_id: gatewayKeyId, key_secret: secret });
    const order = await razorpay.orders.create({ amount: settings.student_fee_paise, currency: "INR", receipt: `school_${user.id.slice(0, 18)}_${Date.now()}`, notes: { product: "school_student_access", schoolId: user.schoolId, studentId: user.id } });
    const { error: saveError } = await supabase.from("school_student_access_payments").insert({ school_id: user.schoolId, student_user_id: user.id, order_id: order.id, amount_paise: settings.student_fee_paise, status: "pending" });
    if (saveError) return NextResponse.json({ error: "Could not save the student payment order." }, { status: 503 });
    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: gatewayKeyId, name: user.name });
  } catch (cause) {
    console.error("School student payment order could not be created:", cause);
    return NextResponse.json({ error: "Could not connect to the school's Razorpay account." }, { status: 502 });
  }
}
