import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { activateSchoolPayment } from "@/lib/school-billing";
import { supabase } from "@/lib/supabase";
import { getInstitutionPlanAmount, getSchoolPlan } from "@/lib/b2b-plans";
import { finalizeSchoolCoupon } from "@/lib/school-coupons";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RazorpayWebhookBody = {
  event?: string;
  payload?: { payment?: { entity?: { id?: string; order_id?: string; status?: string } } };
};

function validSignature(rawBody: string, signature: string, secret: string) {
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest();
  const supplied = Buffer.from(signature, "hex");
  return expected.length === supplied.length && crypto.timingSafeEqual(expected, supplied);
}

async function saveEvent(event: {
  eventId: string;
  eventType: string;
  orderId: string | null;
  paymentId: string | null;
  status: "processing" | "processed" | "ignored" | "failed";
  error?: string | null;
}) {
  const { error } = await supabase.from("school_payment_webhook_events").upsert({
    event_id: event.eventId,
    event_type: event.eventType,
    order_id: event.orderId,
    payment_id: event.paymentId,
    processing_status: event.status,
    error_message: event.error?.slice(0, 500) ?? null,
    processed_at: event.status === "processed" || event.status === "ignored" ? new Date().toISOString() : null,
  }, { onConflict: "event_id" });
  if (error) throw new Error(`Could not write webhook audit event: ${error.message}`);
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const webhookSecret = process.env.RAZORPAY_SCHOOL_WEBHOOK_SECRET;
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!webhookSecret || !keyId || !keySecret) {
    console.error("School Razorpay webhook is missing server configuration.");
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }
  if (!validSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let body: RazorpayWebhookBody;
  try {
    body = JSON.parse(rawBody) as RazorpayWebhookBody;
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  const eventType = String(body.event || "unknown");
  const paymentEntity = body.payload?.payment?.entity;
  const paymentId = String(paymentEntity?.id || "") || null;
  const orderId = String(paymentEntity?.order_id || "") || null;
  const headerEventId = request.headers.get("x-razorpay-event-id");
  const eventId = headerEventId || crypto.createHash("sha256").update(`${eventType}:${paymentId || rawBody}`).digest("hex");

  // This endpoint owns school-plan billing only. Other product events are
  // acknowledged and audit-logged without changing any workspace.
  if (eventType !== "payment.captured" || !paymentId || !orderId) {
    try {
      await saveEvent({ eventId, eventType, orderId, paymentId, status: "ignored", error: "Not a captured school-plan payment event." });
    } catch (error) {
      console.error("Could not audit ignored school payment webhook:", error);
      return NextResponse.json({ error: "Webhook audit write failed." }, { status: 500 });
    }
    return NextResponse.json({ ok: true, ignored: true });
  }

  try {
    const { data: existingEvent, error: eventReadError } = await supabase
      .from("school_payment_webhook_events")
      .select("processing_status")
      .eq("event_id", eventId)
      .maybeSingle();
    if (eventReadError) throw new Error(`Could not check webhook event: ${eventReadError.message}`);
    if (existingEvent?.processing_status === "processed" || existingEvent?.processing_status === "ignored") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    await saveEvent({ eventId, eventType, orderId, paymentId, status: "processing" });

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const [order, payment] = await Promise.all([
      razorpay.orders.fetch(orderId),
      razorpay.payments.fetch(paymentId),
    ]);
    const schoolId = String(order.notes?.schoolId || "");
    const planCode = String(order.notes?.planCode || "");
    const planAmount = Number(order.notes?.planAmount);
    const originalAmount = Number(order.notes?.originalPlanAmount || order.notes?.planAmount);
    const discountPercent = Number(order.notes?.couponDiscountPercent || 0);
    const plan = getSchoolPlan(planCode);
    const expectedAmount = discountPercent === 50 ? Math.round(originalAmount * 0.5) : originalAmount;
    const isSchoolPlan = order.notes?.product === "brainorax_school_annual_plan";

    if (!isSchoolPlan) {
      await saveEvent({ eventId, eventType, orderId, paymentId, status: "ignored", error: "Captured payment is not an institution plan." });
      return NextResponse.json({ ok: true, ignored: true });
    }
    if (!schoolId || !planCode || !plan || !Number.isSafeInteger(planAmount) ||
        !Number.isSafeInteger(originalAmount) || ![0, 50].includes(discountPercent) ||
        planAmount !== expectedAmount || order.id !== orderId ||
        payment.id !== paymentId || payment.order_id !== orderId || payment.status !== "captured" ||
        payment.amount !== order.amount || payment.currency !== "INR" || order.currency !== "INR" ||
        order.amount !== planAmount * 100) {
      await saveEvent({ eventId, eventType, orderId, paymentId, status: "ignored", error: "Provider order/payment did not match the signed school checkout." });
      return NextResponse.json({ ok: true, ignored: true });
    }

    const { data: school, error: schoolError } = await supabase
      .from("schools")
      .select("id,institution_type,plan_code,plan_amount")
      .eq("id", schoolId)
      .maybeSingle();
    if (schoolError) throw new Error(`Could not load school checkout: ${schoolError.message}`);
    if (!school || originalAmount !== getInstitutionPlanAmount(planCode, school.institution_type) || school.plan_code !== planCode || Number(school.plan_amount) !== planAmount) {
      await saveEvent({ eventId, eventType, orderId, paymentId, status: "ignored", error: "Institution plan no longer matches this order." });
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (discountPercent === 50) await finalizeSchoolCoupon(schoolId, orderId, expectedAmount);
    await activateSchoolPayment(schoolId, orderId, paymentId);
    await saveEvent({ eventId, eventType, orderId, paymentId, status: "processed" });
    return NextResponse.json({ ok: true, activated: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown school payment webhook failure.";
    console.error("School Razorpay webhook processing failed:", message);
    try {
      await saveEvent({ eventId, eventType, orderId, paymentId, status: "failed", error: message });
    } catch (auditError) {
      console.error("Could not record failed school payment webhook:", auditError);
    }
    // Non-2xx asks Razorpay to retry transient database/provider failures.
    return NextResponse.json({ error: "Payment received; activation will retry automatically." }, { status: 500 });
  }
}
