import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requirePartner } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";
import { getInstitutionPlanAmount } from "@/lib/b2b-plans";
import { decryptSchoolGatewaySecret, encryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";

export async function POST(request: NextRequest) {
  let partner; try { partner = await requirePartner(); } catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  const body = await request.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id || ""); const paymentId = String(body.razorpay_payment_id || ""); const signature = String(body.razorpay_signature || "");
  if (!orderId || !paymentId || !signature) return NextResponse.json({ error: "Payment confirmation is incomplete." }, { status: 400 });
  const keyId = process.env.RAZORPAY_KEY_ID; const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) return NextResponse.json({ error: "Brainorax payment gateway is unavailable." }, { status: 503 });
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  const supplied = Buffer.from(signature, "hex");
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return NextResponse.json({ error: "Brainorax payment signature did not match." }, { status: 400 });
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const [order, payment] = await Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)]);
    const requestId = String(order.notes?.requestId || "");
    const { data: planRequest } = await supabase.from("partner_school_plan_requests").select("id,school_id,partner_id,plan_code,seats,status,brainorax_order_id,activation_code_encrypted,brainorax_payment_id").eq("id", requestId).eq("partner_id", partner.id).maybeSingle();
    const { data: school } = planRequest ? await supabase.from("schools").select("institution_type").eq("id", planRequest.school_id).eq("partner_id", partner.id).maybeSingle() : { data: null };
    const expectedAmount = school && planRequest ? getInstitutionPlanAmount(planRequest.plan_code, school.institution_type) : null;
    if (!planRequest || !school || !expectedAmount || planRequest.brainorax_order_id !== orderId || order.notes?.product !== "brainorax_partner_school_prepaid_plan" || order.notes?.partnerId !== partner.id || order.notes?.schoolId !== planRequest.school_id || order.notes?.planCode !== planRequest.plan_code || Number(order.notes?.seats) !== planRequest.seats || Number(order.notes?.planAmount) !== expectedAmount || order.amount !== expectedAmount * 100 || payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount || order.currency !== "INR") return NextResponse.json({ error: "Captured payment does not match this school request." }, { status: 400 });
    if (planRequest.status !== "requested" && planRequest.brainorax_payment_id !== paymentId) return NextResponse.json({ error: "This request has already been funded by a different payment." }, { status: 409 });
    const activationCode = crypto.randomBytes(8).toString("hex").toUpperCase();
    const hash = crypto.createHash("sha256").update(activationCode).digest("hex");
    const encrypted = encryptSchoolGatewaySecret(activationCode);
    const { data: funded, error } = await supabase.rpc("partner_fund_school_plan_request", { p_request_id: requestId, p_order_id: orderId, p_payment_id: paymentId, p_activation_hash: hash, p_activation_encrypted: encrypted });
    if (error) return NextResponse.json({ error: "Payment captured; activation code issue needs a retry. Contact support with the payment ID." }, { status: 503 });
    let issuedCode = activationCode;
    if (funded?.already) {
      const { data: latest } = await supabase.from("partner_school_plan_requests").select("activation_code_encrypted,brainorax_payment_id").eq("id", requestId).maybeSingle();
      if (!latest?.activation_code_encrypted || latest.brainorax_payment_id !== paymentId) return NextResponse.json({ error: "This request was funded elsewhere. Contact Brainorax before sharing a code." }, { status: 409 });
      issuedCode = decryptSchoolGatewaySecret(latest.activation_code_encrypted);
    }
    return NextResponse.json({ ok: true, activationCode: issuedCode, schoolName: order.notes?.schoolId, seats: Number(order.notes?.seats) });
  } catch (cause) { console.error("Brainorax prepaid school payment verification failed", cause); return NextResponse.json({ error: "Could not verify payment with Razorpay." }, { status: 502 }); }
}
