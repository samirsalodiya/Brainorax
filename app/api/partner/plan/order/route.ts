import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requirePartner } from "@/lib/partner-session";
import { getPartnerPlan, PARTNER_TOPUP } from "@/lib/partner-plans";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const body = await request.json().catch(() => ({}));
  const planCode = String(body.planCode || "");

  const isTopup = planCode === "topup_500";
  const plan = isTopup ? PARTNER_TOPUP : getPartnerPlan(planCode);
  if (!plan) return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });

  if (plan.code === "license_2m" && partner.planCode !== "demo" && partner.planExpiresAt && Date.parse(partner.planExpiresAt) > Date.now()) {
    return NextResponse.json({ error: "Your partner licence is already active. You can purchase another licence after it expires." }, { status: 409 });
  }

  if (isTopup) {
    const isActive = partner.planCode !== "demo" && partner.planExpiresAt && new Date(partner.planExpiresAt).getTime() > Date.now();
    if (!isActive) return NextResponse.json({ error: "Top-up requires an active yearly plan." }, { status: 400 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ error: "Payment is not configured. Contact Brainorax." }, { status: 503 });

  let order;
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    order = await razorpay.orders.create({
      amount: plan.amount * 100,
      currency: "INR",
      receipt: `partner_${partner.id.slice(0, 12)}_${Date.now()}`,
      notes: {
        product: "brainorax_partner_plan",
        partnerId: partner.id,
        planCode: plan.code,
        planAmount: String(plan.amount),
        ...(plan.code === "license_2m" ? { baseAmount: "3000", gstRate: "18", gstAmount: "540", durationMonths: "2" } : {}),
        commissionPercent: String("commissionPercent" in plan ? plan.commissionPercent : 0),
      },
    });
  } catch (err) {
    console.error("Partner plan order creation failed:", err);
    return NextResponse.json({ error: "Could not create payment order. Please retry." }, { status: 502 });
  }

  const { error: dbErr } = await supabase.from("partner_plan_orders").insert({
    order_id: order.id,
    partner_id: partner.id,
    plan_code: plan.code,
    amount_paise: plan.amount * 100,
    status: "pending",
  });
  if (dbErr) {
    console.error("Could not save partner plan order:", dbErr.message);
    const message = plan.code === "license_2m" && dbErr.code === "23514"
      ? "License checkout setup is still being applied. No payment was started; please refresh and retry shortly."
      : "Order record failed. Please retry.";
    return NextResponse.json({ error: message }, { status: 503 });
  }

  return NextResponse.json({
    ok: true,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId,
    planName: plan.name,
    partnerName: partner.name,
    email: partner.email,
    phone: partner.phone,
  });
}
