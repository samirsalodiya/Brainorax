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
  const seats = Number(body.seats);
  const selectedPlan = getSchoolPlan(`students_${seats}`);
  if (!selectedPlan || ![150, 400, 600].includes(seats)) return NextResponse.json({ error: "Choose a 150, 400, or 600 student plan." }, { status: 400 });
  const [{ data: school }, { data: billing }] = await Promise.all([
    supabase.from("schools").select("id,name,email,phone,institution_type,partner_id").eq("id", schoolId).eq("partner_id", partner.id).maybeSingle(),
    supabase.from("partners").select("gateway_key_id,gateway_secret_encrypted,price_students_150,price_students_400,price_students_600").eq("id", partner.id).maybeSingle(),
  ]);
  if (!school) return NextResponse.json({ error: "School is not linked to this partner." }, { status: 404 });
  let planRequest: { id: string; school_id: string; partner_id: string; plan_code: string; seats: number; status: string; request_expires_at: string } | null = null;
  if (requestId) {
    const { data, error } = await supabase.from("partner_school_plan_requests").select("id,school_id,partner_id,plan_code,seats,status,request_expires_at").eq("id", requestId).eq("school_id", schoolId).eq("partner_id", partner.id).maybeSingle();
    if (error) return NextResponse.json({ error: "Could not load this school's current plan request." }, { status: 503 });
    planRequest = data;
  } else {
    const { data, error } = await supabase.from("partner_school_plan_requests").select("id,school_id,partner_id,plan_code,seats,status,request_expires_at").eq("school_id", schoolId).eq("partner_id", partner.id).in("status", ["requested", "funded", "checkout_pending"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) return NextResponse.json({ error: "Could not load this school's current plan request." }, { status: 503 });
    planRequest = data;
  }
  if (planRequest && planRequest.status !== "requested") return NextResponse.json({ error: "This school already has a funded or active checkout plan." }, { status: 409 });
  if (planRequest && Date.parse(planRequest.request_expires_at) <= Date.now()) return NextResponse.json({ error: "This school plan request has expired. Ask the school to submit it again." }, { status: 409 });
  const plan = selectedPlan;
  const priceColumn = seats === 150 ? "price_students_150" : seats === 400 ? "price_students_400" : "price_students_600";
  if (!billing?.gateway_key_id || !billing.gateway_secret_encrypted || !Number.isSafeInteger(Number(billing[priceColumn])) || Number(billing[priceColumn]) < 1) return NextResponse.json({ error: "Connect your Razorpay gateway and set this school plan's price before paying Brainorax." }, { status: 409 });
  const amount = plan ? getInstitutionPlanAmount(plan.code, school.institution_type) : null;
  const base = plan ? getInstitutionPlanBaseAmount(plan.code, school.institution_type) : null;
  if (!plan || !amount || !base) return NextResponse.json({ error: "The selected school plan is not valid." }, { status: 409 });
  const keyId = process.env.RAZORPAY_KEY_ID; const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) return NextResponse.json({ error: "Brainorax online payment is not configured." }, { status: 503 });
  try {
    let fundingRequestId = planRequest?.id || "";
    if (!planRequest) {
      const { data: created, error: createError } = await supabase.from("partner_school_plan_requests").insert({ school_id: school.id, partner_id: partner.id, plan_code: plan.code, seats: plan.seats }).select("id,school_id,partner_id,plan_code,seats,status,request_expires_at").single();
      if (createError || !created) return NextResponse.json({ error: "Could not save the plan against this school." }, { status: 503 });
      fundingRequestId = created.id;
    } else {
      const { data: updated, error: updateError } = await supabase.from("partner_school_plan_requests").update({ plan_code: plan.code, seats: plan.seats, brainorax_order_id: null }).eq("id", planRequest.id).eq("status", "requested").select("id").maybeSingle();
      if (updateError || !updated) return NextResponse.json({ error: "Could not update the school's selected plan." }, { status: 409 });
      fundingRequestId = updated.id;
    }
    if (!fundingRequestId) return NextResponse.json({ error: "Could not save this school's plan request." }, { status: 503 });
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    const order = await razorpay.orders.create({ amount: amount * 100, currency: "INR", receipt: `b2b_${school.id.slice(0, 10)}_${Date.now()}`, notes: { product: "brainorax_partner_school_prepaid_plan", partnerId: partner.id, schoolId, requestId: fundingRequestId, planCode: plan.code, seats: String(plan.seats), planAmount: String(amount), baseAmount: String(base), taxAmount: String(getInstitutionPlanTaxAmount(base)) } });
    const { data: saved, error: saveError } = await supabase.from("partner_school_plan_requests").update({ brainorax_order_id: order.id }).eq("id", fundingRequestId).eq("status", "requested").select("id").maybeSingle();
    if (saveError || !saved) return NextResponse.json({ error: "Could not link Brainorax checkout to this request." }, { status: 503 });
    return NextResponse.json({ requestId: fundingRequestId, seats: plan.seats, orderId: order.id, amount: order.amount, currency: order.currency, keyId, planName: plan.name, schoolName: school.name, schoolEmail: school.email, schoolPhone: school.phone });
  } catch (cause) { console.error("Partner prepaid school order failed", cause); return NextResponse.json({ error: "Could not open Brainorax checkout." }, { status: 502 }); }
}
