import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSessionUser } from "@/lib/session";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";
import { supabase } from "@/lib/supabase";
import { hashPartnerSchoolActivationCode } from "@/lib/partner-school-activation-code";

const priceColumns = { students_150: "price_students_150", students_400: "price_students_400", students_600: "price_students_600" } as const;

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const activationCode = String(body.activationCode || "").trim();
  if (!/^\d{12}$/.test(activationCode)) return NextResponse.json({ error: "Enter the 12-digit school activation code from your partner." }, { status: 400 });
  const { data: entitlement } = await supabase.from("partner_school_plan_requests").select("id,school_id,partner_id,plan_code,seats,status,request_expires_at").eq("activation_code_hash", hashPartnerSchoolActivationCode(activationCode)).eq("school_id", user.schoolId).maybeSingle();
  if (!entitlement || !["funded", "checkout_pending"].includes(entitlement.status) || Date.parse(entitlement.request_expires_at) <= Date.now()) return NextResponse.json({ error: "This school plan has not been funded by the partner, has expired, or is already used." }, { status: 409 });
  const column = priceColumns[entitlement.plan_code as keyof typeof priceColumns];
  if (!column) return NextResponse.json({ error: "This code contains an unsupported school plan." }, { status: 409 });
  const [{ data: school }, { data: partner }] = await Promise.all([
    supabase.from("schools").select("id,name,email,phone,partner_id").eq("id", user.schoolId).maybeSingle(),
    supabase.from("partners").select(`id,company,name,plan_code,plan_expires_at,gateway_key_id,gateway_secret_encrypted,${column}`).eq("id", entitlement.partner_id).maybeSingle(),
  ]);
  if (!school || school.partner_id !== entitlement.partner_id || !partner?.gateway_key_id || !partner.gateway_secret_encrypted || partner.plan_code === "demo" || !partner.plan_expires_at || Date.parse(partner.plan_expires_at) <= Date.now()) return NextResponse.json({ error: "Partner's active licence and gateway are required to complete this school checkout." }, { status: 409 });
  const amount = Number((partner as Record<string, unknown>)[column]);
  if (!Number.isSafeInteger(amount) || amount < 1) return NextResponse.json({ error: "The partner has not set this plan price." }, { status: 409 });
  try {
    const secret = decryptSchoolGatewaySecret(partner.gateway_secret_encrypted);
    const razorpay = new Razorpay({ key_id: partner.gateway_key_id, key_secret: secret });
    const order = await razorpay.orders.create({ amount: amount * 100, currency: "INR", receipt: `school_${school.id.slice(0, 10)}_${Date.now()}`, notes: { product: "partner_school_retail_plan", requestId: entitlement.id, partnerId: partner.id, schoolId: school.id, planCode: entitlement.plan_code, seats: String(entitlement.seats) } });
    const { error: saveError } = await supabase.from("partner_school_retail_orders").insert({ order_id: order.id, request_id: entitlement.id, partner_id: partner.id, school_id: school.id, seats: entitlement.seats, amount_paise: amount * 100 });
    if (saveError) return NextResponse.json({ error: "Could not save the school checkout. Retry or contact your partner." }, { status: 503 });
    const { error } = await supabase.rpc("partner_start_school_plan_checkout", { p_request_id: entitlement.id, p_school_id: school.id, p_order_id: order.id });
    if (error) return NextResponse.json({ error: "Could not reserve this funded school plan for checkout." }, { status: 409 });
    return NextResponse.json({ requestId: entitlement.id, orderId: order.id, amount: order.amount, currency: order.currency, keyId: partner.gateway_key_id, checkoutName: partner.company || partner.name, schoolName: school.name, schoolEmail: school.email, schoolPhone: school.phone, seats: entitlement.seats });
  } catch (cause) { console.error("Partner school retail order failed", cause); return NextResponse.json({ error: "Could not open the partner's Razorpay checkout." }, { status: 502 }); }
}
