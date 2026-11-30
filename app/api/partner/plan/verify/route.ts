import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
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
    .select("order_id,partner_id,status")
    .eq("order_id", orderId)
    .eq("partner_id", partner.id)
    .maybeSingle();
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status === "paid") return NextResponse.json({ ok: true, already: true });

  const { data: result, error: rpcErr } = await supabase.rpc("partner_apply_plan_payment", {
    p_order_id: orderId,
    p_payment_id: paymentId,
  });
  if (rpcErr) {
    console.error("Partner plan payment apply failed:", rpcErr.message);
    return NextResponse.json({ error: "Payment confirmed but plan activation failed. Contact Brainorax support." }, { status: 503 });
  }

  return NextResponse.json({ ok: true, result });
}
