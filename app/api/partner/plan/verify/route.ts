import crypto from "crypto";
import Razorpay from "razorpay";
import { NextRequest, NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
import { ensurePartnerRegistrationInvite } from "@/lib/partner-registration-invite";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const body = await request.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!orderId || !paymentId || !signature || !secret) {
    return NextResponse.json({ error: "Payment verification details are incomplete." }, { status: 400 });
  }

  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  let supplied: Buffer;
  try { supplied = Buffer.from(signature, "hex"); } catch { supplied = Buffer.alloc(0); }
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  // Confirm the order belongs to this partner
  const { data: order } = await supabase
    .from("partner_plan_orders")
    .select("order_id,partner_id,status,plan_code,amount_paise")
    .eq("order_id", orderId)
    .eq("partner_id", partner.id)
    .maybeSingle();
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  try {
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID || "", key_secret: secret });
    const [gatewayOrder, payment] = await Promise.all([
      razorpay.orders.fetch(orderId),
      razorpay.payments.fetch(paymentId),
    ]);
    if (
      gatewayOrder.id !== orderId ||
      gatewayOrder.amount !== order.amount_paise ||
      gatewayOrder.currency !== "INR" ||
      gatewayOrder.notes?.product !== "brainorax_partner_plan" ||
      gatewayOrder.notes?.partnerId !== partner.id ||
      gatewayOrder.notes?.planCode !== order.plan_code ||
      payment.id !== paymentId ||
      payment.order_id !== orderId ||
      payment.status !== "captured" ||
      payment.amount !== order.amount_paise ||
      payment.currency !== "INR"
    ) {
      return NextResponse.json({ error: "Razorpay could not confirm the expected captured partner-license payment." }, { status: 400 });
    }
  } catch (error) {
    console.error("Partner payment confirmation lookup failed:", error);
    return NextResponse.json({ error: "Could not confirm payment with Razorpay. Please retry in a moment." }, { status: 502 });
  }

  if (order.status === "paid") {
    if (order.plan_code !== "license_2m") return NextResponse.json({ ok: true, already: true });
    try {
      const inviteUrl = await ensurePartnerRegistrationInvite(partner.id, request.nextUrl.origin);
      return NextResponse.json({ ok: true, already: true, inviteUrl });
    } catch (error) {
      console.error("Partner license invite link creation failed:", error);
      return NextResponse.json({ ok: true, already: true, inviteError: "Refresh the dashboard and create a school invitation link from Overview." });
    }
  }

  const { data: result, error: rpcErr } = await supabase.rpc("partner_apply_plan_payment", {
    p_order_id: orderId,
    p_payment_id: paymentId,
  });
  if (rpcErr) {
    console.error("Partner plan payment apply failed:", rpcErr.message);
    return NextResponse.json({ error: "Payment confirmed but plan activation failed. Contact Brainorax support." }, { status: 503 });
  }

  if (order.plan_code === "license_2m") {
    try {
      const inviteUrl = await ensurePartnerRegistrationInvite(partner.id, request.nextUrl.origin);
      return NextResponse.json({ ok: true, result, inviteUrl });
    } catch (error) {
      console.error("Partner license invite link creation failed:", error);
      return NextResponse.json({ ok: true, result, inviteError: "Refresh the dashboard and create a school invitation link from Overview." });
    }
  }

  return NextResponse.json({ ok: true, result });
}
