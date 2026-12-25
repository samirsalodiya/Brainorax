import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSessionUser } from "@/lib/session";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id || ""); const paymentId = String(body.razorpay_payment_id || ""); const signature = String(body.razorpay_signature || "");
  const { data: sale } = await supabase.from("partner_school_retail_orders").select("order_id,request_id,partner_id,school_id,seats,amount_paise,status").eq("order_id", orderId).eq("school_id", user.schoolId).maybeSingle();
  if (!sale || !paymentId || !signature) return NextResponse.json({ error: "School checkout record or payment confirmation is missing." }, { status: 400 });
  const [{ data: partner }, { data: planRequest }] = await Promise.all([
    supabase.from("partners").select("gateway_key_id,gateway_secret_encrypted").eq("id", sale.partner_id).maybeSingle(),
    supabase.from("partner_school_plan_requests").select("id,school_id,partner_id,plan_code,seats,status").eq("id", sale.request_id).eq("school_id", user.schoolId).maybeSingle(),
  ]);
  if (!partner?.gateway_key_id || !partner.gateway_secret_encrypted || !planRequest || planRequest.status !== "checkout_pending" || planRequest.partner_id !== sale.partner_id || planRequest.seats !== sale.seats) return NextResponse.json({ error: "Partner checkout could not be verified." }, { status: 409 });
  try {
    const secret = decryptSchoolGatewaySecret(partner.gateway_secret_encrypted);
    const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest(); const supplied = Buffer.from(signature, "hex");
    if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return NextResponse.json({ error: "Razorpay payment signature did not match." }, { status: 400 });
    const razorpay = new Razorpay({ key_id: partner.gateway_key_id, key_secret: secret });
    const [order, payment] = await Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)]);
    if (order.notes?.product !== "partner_school_retail_plan" || order.notes?.requestId !== sale.request_id || order.notes?.partnerId !== sale.partner_id || order.notes?.schoolId !== user.schoolId || Number(order.notes?.seats) !== sale.seats || payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== sale.amount_paise || order.amount !== sale.amount_paise || order.currency !== "INR") return NextResponse.json({ error: "Captured payment did not match this school's plan." }, { status: 400 });
    const { error } = await supabase.rpc("partner_apply_school_retail_payment", { p_request_id: sale.request_id, p_school_id: user.schoolId, p_order_id: orderId, p_payment_id: paymentId });
    if (error) return NextResponse.json({ error: "Payment is captured; school activation needs a retry. Contact your partner with the payment ID." }, { status: 503 });
    return NextResponse.json({ ok: true, redirect: "/school/dashboard" });
  } catch (cause) { console.error("Partner gateway school payment verify failed", cause); return NextResponse.json({ error: "Could not confirm payment with the partner's Razorpay account." }, { status: 502 }); }
}
