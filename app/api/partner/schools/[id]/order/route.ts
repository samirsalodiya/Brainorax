import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { requirePartner } from "@/lib/partner-session";
import { getInstitutionPlanAmount, getInstitutionPlanBaseAmount, getInstitutionPlanTaxAmount, getSchoolPlan } from "@/lib/b2b-plans";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let partner;
  try { partner = await requirePartner(); } catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  if (partner.planCode === "demo" || !partner.planExpiresAt || Date.parse(partner.planExpiresAt) <= Date.now()) return NextResponse.json({ error: "An active partner licence is required." }, { status: 403 });
  const { id: schoolId } = await params;
  const body = await request.json().catch(() => ({}));
  const requestId = String(body.requestId || "");
  const requestCode = String(body.requestCode || "").trim();
  if (!/^\d{12}$/.test(requestCode)) return NextResponse.json({ error: "Enter the school's 12-digit plan request code." }, { status: 400 });
  const [{ data: school }, { data: planRequest, error }, { data: billing }] = await Promise.all([
    supabase.from("schools").select("id,name,email,phone,institution_type,partner_id").eq("id", schoolId).eq("partner_id", partner.id).maybeSingle(),
    supabase.from("partner_school_plan_requests").select("id,school_id,partner_id,plan_code,seats,status,request_expires_at,request_code_hash").eq("id", requestId).eq("school_id", schoolId).eq("partner_id", partner.id).maybeSingle(),
    supabase.from("partners").select("gateway_key_id,gateway_secret_encrypted,price_students_150,price_students_400,price_students_600").eq("id", partner.id).maybeSingle(),
  ]);
  if (!school) return NextResponse.json({ error: "School is not linked to this partner." }, { status: 404 });
  if (error || !planRequest || planRequest.status !== "requested" || Date.parse(planRequest.request_expires_at) <= Date.now()) return NextResponse.json({ error: "This school plan request is missing, expired, or already funded." }, { status: 409 });
  if (crypto.createHash("sha256").update(requestCode).digest("hex") !== planRequest.request_code_hash) return NextResponse.json({ error: "The 12-digit code does not match this school plan request." }, { status: 403 });
  const plan = getSchoolPlan(planRequest.plan_code);
  if (Number(body.seats) !== planRequest.seats) return NextResponse.json({ error: "Partner can only pay for the plan selected in this school request." }, { status: 409 });
  const priceColumn = planRequest.seats === 150 ? "price_students_150" : planRequest.seats === 400 ? "price_students_400" : "price_students_600";
  if (!billing?.gateway_key_id || !billing.gateway_secret_encrypted || !Number.isSafeInteger(Number(billing[priceColumn])) || Number(billing[priceColumn]) < 1) return NextResponse.json({ error: "Connect your Razorpay gateway and set this school plan's price before paying Brainorax." }, { status: 409 });
  const amount = plan ? getInstitutionPlanAmount(plan.code, school.institution_type) : null;
  const base = plan ? getInstitutionPlanBaseAmount(plan.code, school.institution_type) : null;
  if (!plan || plan.seats !== planRequest.seats || !amount || !base) return NextResponse.json({ error: "The requested plan is not valid." }, { status: 409 });
  const keyId = process.env.RAZORPAY_KEY_ID; const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) return NextResponse.json({ error: "Brainorax online payment is not configured." }, { status: 503 });
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const order = await razorpay.orders.create({ amount: amount * 100, currency: "INR", receipt: `b2b_${school.id.slice(0, 10)}_${Date.now()}`, notes: { product: "brainorax_partner_school_prepaid_plan", partnerId: partner.id, schoolId, requestId, planCode: plan.code, seats: String(plan.seats), planAmount: String(amount), baseAmount: String(base), taxAmount: String(getInstitutionPlanTaxAmount(base)) } });
    const { error: saveError } = await supabase.from("partner_school_plan_requests").update({ brainorax_order_id: order.id }).eq("id", requestId).eq("status", "requested");
    if (saveError) return NextResponse.json({ error: "Could not link Brainorax checkout to this request." }, { status: 503 });
    return NextResponse.json({ requestId, orderId: order.id, amount: order.amount, currency: order.currency, keyId, planName: plan.name, schoolName: school.name, schoolEmail: school.email, schoolPhone: school.phone });
  } catch (cause) { console.error("Partner prepaid school order failed", cause); return NextResponse.json({ error: "Could not open Brainorax checkout." }, { status: 502 }); }
}
