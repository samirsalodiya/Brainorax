import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "student" || !user.schoolId) return NextResponse.json({ error: "School student sign-in required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  if (!orderId || !paymentId || !signature) return NextResponse.json({ error: "Payment confirmation details are incomplete." }, { status: 400 });
  const [{ data: pending, error: paymentError }, { data: settings, error: settingsError }, { data: school, error: schoolError }, inheritance] = await Promise.all([
    supabase.from("school_student_access_payments").select("id,amount_paise,status").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("order_id", orderId).maybeSingle(),
    supabase.from("school_billing_settings").select("gateway_key_id,gateway_secret_encrypted").eq("school_id", user.schoolId).maybeSingle(),
    supabase.from("schools").select("subscription_ends_at,status,demo_only,payment_status").eq("id", user.schoolId).maybeSingle(),
    getPartnerSchoolInheritance(user.schoolId),
  ]);
  if (paymentError || settingsError || schoolError) return NextResponse.json({ error: "Could not validate the school payment setup." }, { status: 503 });
  if (!school || school.status !== "active" || school.demo_only || !["paid", "complimentary"].includes(school.payment_status)) return NextResponse.json({ error: "Student fee collection requires an active paid or complimentary school plan." }, { status: 403 });
  const gatewayKeyId = inheritance ? inheritance.gatewayKeyId : settings?.gateway_key_id;
  const gatewaySecretEncrypted = inheritance ? inheritance.gatewaySecretEncrypted : settings?.gateway_secret_encrypted;
  if (!pending || !gatewayKeyId || !gatewaySecretEncrypted) return NextResponse.json({ error: "This order is not linked to an active payment gateway." }, { status: 403 });
  try {
    const secret = decryptSchoolGatewaySecret(gatewaySecretEncrypted);
    const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
    const supplied = Buffer.from(signature, "hex");
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    const razorpay = new Razorpay({ key_id: gatewayKeyId, key_secret: secret });
    const [order, payment] = await Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)]);
    if (order.notes?.product !== "school_student_access" || order.notes?.schoolId !== user.schoolId || order.notes?.studentId !== user.id || payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== pending.amount_paise || order.amount !== pending.amount_paise || order.currency !== "INR") return NextResponse.json({ error: "Razorpay could not confirm the expected student fee." }, { status: 400 });
    const sixMonthsFromNow = new Date(); sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
    const schoolPlanEnd = school.subscription_ends_at ? Date.parse(school.subscription_ends_at) : Number.POSITIVE_INFINITY;
    const expiresAt = new Date(Math.min(sixMonthsFromNow.getTime(), schoolPlanEnd)).toISOString();
    const { error: updateError } = await supabase.from("school_student_access_payments").update({ status: "paid", payment_id: paymentId, paid_at: new Date().toISOString(), expires_at: expiresAt, payment_source: "razorpay" }).eq("id", pending.id).eq("status", "pending");
    if (updateError) return NextResponse.json({ error: "Payment was received but student access could not be updated. Contact the school principal." }, { status: 503 });
    return NextResponse.json({ ok: true });
  } catch (cause) {
    console.error("School student payment verification failed:", cause);
    return NextResponse.json({ error: "Could not verify the payment with the school's Razorpay account." }, { status: 502 });
  }
}
