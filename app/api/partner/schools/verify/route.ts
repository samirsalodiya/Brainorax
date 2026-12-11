import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requirePartner } from "@/lib/partner-session";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { supabase } from "@/lib/supabase";
import { getPartnerCommissionRate, isCommissionPartnerPlan } from "@/lib/partner-plans";

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const body = await request.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  if (!orderId || !paymentId || !signature) return NextResponse.json({ error: "Payment confirmation details are incomplete." }, { status: 400 });

  const [{ data: sale, error: saleError }, { data: gateway, error: gatewayError }] = await Promise.all([
    supabase.from("partner_school_orders").select("order_id,partner_id,school_id,seats,amount_paise,commission_base_paise,status,expires_at,gateway_mode,commission_rate_percent").eq("order_id", orderId).eq("partner_id", partner.id).maybeSingle(),
    supabase.from("partners").select("gateway_key_id,gateway_secret_encrypted").eq("id", partner.id).maybeSingle(),
  ]);
  if (saleError || gatewayError) return NextResponse.json({ error: "Could not load the school payment record." }, { status: 503 });
  if (!sale) return NextResponse.json({ error: "School payment order not found." }, { status: 404 });
  if (sale.status === "paid") return NextResponse.json({ ok: true, already: true });
  if (sale.status !== "pending" || (sale.expires_at && Date.parse(sale.expires_at) <= Date.now())) return NextResponse.json({ error: "This school checkout expired. Start a new checkout from the partner dashboard." }, { status: 410 });

  const isBrainoraxGateway = sale.gateway_mode === "brainorax";
  const expectedCommissionRate = isCommissionPartnerPlan(partner.planCode) ? getPartnerCommissionRate(partner.planCode) : 0;
  const keyId = isBrainoraxGateway ? process.env.RAZORPAY_KEY_ID : gateway?.gateway_key_id;
  const secret = isBrainoraxGateway
    ? process.env.RAZORPAY_KEY_SECRET
    : gateway?.gateway_secret_encrypted ? decryptSchoolGatewaySecret(gateway.gateway_secret_encrypted) : null;
  if (!keyId || !secret) return NextResponse.json({ error: isBrainoraxGateway ? "Brainorax payment gateway is not configured." : "Partner payment gateway is no longer configured." }, { status: 409 });

  try {
    const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
    const supplied = Buffer.from(signature, "hex");
    if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const [order, payment] = await Promise.all([razorpay.orders.fetch(orderId), razorpay.payments.fetch(paymentId)]);
    const expectedProduct = isBrainoraxGateway ? "brainorax_partner_school_plan" : "partner_school_plan";
    if (order.notes?.product !== expectedProduct || order.notes?.gatewayMode !== sale.gateway_mode || order.notes?.partnerId !== partner.id || order.notes?.schoolId !== sale.school_id || Number(order.notes?.seats) !== sale.seats || Number(sale.commission_rate_percent) !== (isBrainoraxGateway ? expectedCommissionRate : 0) || Number(order.notes?.commissionRatePercent) !== (isBrainoraxGateway ? expectedCommissionRate : 0) || (isBrainoraxGateway && Number(order.notes?.baseAmount) * 100 !== sale.commission_base_paise) || payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== sale.amount_paise || order.amount !== sale.amount_paise || order.currency !== "INR") {
      return NextResponse.json({ error: "Razorpay could not confirm the expected school plan payment." }, { status: 400 });
    }
    const { data: result, error } = await supabase.rpc("partner_apply_school_payment", { p_order_id: orderId, p_payment_id: paymentId });
    if (error) {
      const message = error.message;
      if (message.includes("PARTNER_SEATS_EXHAUSTED")) return NextResponse.json({ error: "Payment is captured, but your partner seat pool is exhausted. Contact support to complete activation." }, { status: 409 });
      if (message.includes("PARTNER_SCHOOL_LIMIT")) return NextResponse.json({ error: "Payment is captured, but your school limit is reached. Contact support to complete activation." }, { status: 409 });
      console.error("Partner school payment activation failed:", message);
      return NextResponse.json({ error: "Payment is captured, but activation needs support. Your sale record is saved." }, { status: 503 });
    }
    return NextResponse.json({ ok: true, result, receipt: { orderId, paymentId, schoolId: sale.school_id, seats: sale.seats, amountPaise: sale.amount_paise, commissionAmountPaise: result?.commissionAmountPaise ?? 0 } });
  } catch (cause) {
    console.error("Partner school payment verification failed:", cause);
      return NextResponse.json({ error: "Could not verify the school payment with the configured checkout." }, { status: 502 });
  }
}
