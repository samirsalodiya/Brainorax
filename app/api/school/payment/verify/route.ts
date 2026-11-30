import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { activateSchoolPayment } from "@/lib/school-billing";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { finalizeSchoolCoupon } from "@/lib/school-coupons";
import { getInstitutionPlanAmount, getSchoolPlan } from "@/lib/b2b-plans";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const schoolId = String(body.schoolId || "");
  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!schoolId || !orderId || !paymentId || !signature || !secret || !keyId) {
    return NextResponse.json({ error: "Payment verification details are incomplete." }, { status: 400 });
  }
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  let supplied: Buffer;
  try { supplied = Buffer.from(signature, "hex"); } catch { supplied = Buffer.alloc(0); }
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return NextResponse.json({ error: "Razorpay signature verification failed." }, { status: 400 });
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
  let order;
  let payment;
  try {
    [order, payment] = await Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)]);
  } catch {
    return NextResponse.json({ error: "Razorpay could not confirm this payment. Please retry in a moment." }, { status: 400 });
  }
  const plan = getSchoolPlan(String(order.notes?.planCode || ""));
  const couponPercent = Number(order.notes?.couponDiscountPercent || 0);
  const originalAmount = Number(order.notes?.originalPlanAmount || order.notes?.planAmount);
  const expectedAmount = couponPercent === 50 ? Math.round(originalAmount * 0.5) : originalAmount;
  if (order.notes?.product !== "brainorax_school_annual_plan" || order.notes?.schoolId !== schoolId || order.id !== orderId ||
      payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount || order.currency !== "INR" ||
      !plan || !Number.isSafeInteger(originalAmount) || ![0, 50].includes(couponPercent) ||
      order.amount !== Number(order.notes?.planAmount) * 100 || order.amount !== expectedAmount * 100) {
    return NextResponse.json({ error: "The captured payment does not match this school plan." }, { status: 400 });
  }

  const { data: school, error: schoolError } = await supabase.from("schools").select("*").eq("id", schoolId).maybeSingle();
  const expectedOriginalAmount = school ? getInstitutionPlanAmount(String(order.notes?.planCode || ""), school.institution_type) : null;
  if (!expectedOriginalAmount || originalAmount !== expectedOriginalAmount) return NextResponse.json({ error: "The captured payment does not match this institution type and plan." }, { status: 400 });
  if (schoolError || !school || school.payment_order_id !== orderId || school.plan_code !== order.notes?.planCode || Number(school.plan_amount) * 100 !== order.amount) {
    return NextResponse.json({ error: "School checkout details did not match. Contact Brainorax support before retrying." }, { status: 409 });
  }
  try {
    if (couponPercent === 50) await finalizeSchoolCoupon(schoolId, orderId, expectedAmount);
    const principal = await activateSchoolPayment(schoolId, orderId, paymentId);
    await setSession(principal.id);
    return NextResponse.json({ ok: true, redirect: "/school/dashboard" });
  } catch (error) {
    console.error("Paid school principal account creation failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Payment confirmed; contact support to finish account activation." }, { status: 503 });
  }
}
