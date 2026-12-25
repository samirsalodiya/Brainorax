import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getInstitutionPlanAmount, getSchoolPlan } from "@/lib/b2b-plans";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { lookupSchoolCoupon, reserveSchoolCoupon } from "@/lib/school-coupons";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !["school", "teacher"].includes(user.role) || !user.schoolId) return NextResponse.json({ error: "Principal login required." }, { status: 401 });
  const { data: school, error } = await supabase.from("schools").select("id,name,email,institution_type,status,plan_code,plan_amount,seat_limit,demo_only,demo_expires_at,payment_status,subscription_ends_at,partner_id").eq("id", user.schoolId).maybeSingle();
  if (error || !school) return NextResponse.json({ error: "Could not load this institution workspace." }, { status: 503 });
  const demoExpired = Boolean(school.demo_only && (school.status !== "active" || !school.demo_expires_at || new Date(school.demo_expires_at).getTime() <= Date.now()));
  const subscriptionEnd = school.subscription_ends_at ? new Date(school.subscription_ends_at).getTime() : null;
  const termExpired = Boolean(!school.demo_only && ["paid", "pending", "complimentary"].includes(school.payment_status) && subscriptionEnd !== null && subscriptionEnd <= Date.now());
  if (!school.demo_only && !termExpired) return NextResponse.json({ error: "This institution workspace does not currently need an upgrade or renewal." }, { status: 409 });
  let partnerPricing: { name: string; active: boolean; gatewayReady: boolean; prices: { 150: number | null; 400: number | null; 600: number | null } } | null = null;
  let partnerPlanRequest: { id: string; planCode: string; seats: number; status: string; expiresAt: string } | null = null;
  if (school.partner_id) {
    const demoEnded = school.demo_only && (school.status !== "active" || !school.demo_expires_at || Date.parse(school.demo_expires_at) <= Date.now());
    const planEnded = !school.demo_only && Boolean(school.subscription_ends_at && Date.parse(school.subscription_ends_at) <= Date.now());
    if (demoEnded || planEnded) {
      await supabase.from("partner_school_plan_requests").update({ status: "expired" }).eq("school_id", school.id).in("status", ["requested", "funded", "checkout_pending"]).lt("request_expires_at", new Date().toISOString());
      const { data: requestRow } = await supabase.from("partner_school_plan_requests").select("id,plan_code,seats,status,request_expires_at").eq("school_id", school.id).in("status", ["requested", "funded", "checkout_pending"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (requestRow) partnerPlanRequest = { id: requestRow.id, planCode: requestRow.plan_code, seats: requestRow.seats, status: requestRow.status, expiresAt: requestRow.request_expires_at };
    }
    partnerPricing = { name: "School partner", active: false, gatewayReady: false, prices: { 150: null, 400: null, 600: null } };
    const { data: partner } = await supabase.from("partners")
      .select("name,company,plan_code,plan_expires_at,gateway_key_id,price_students_150,price_students_400,price_students_600")
      .eq("id", school.partner_id).maybeSingle();
    if (partner) {
      const active = partner.plan_code !== "demo" && Boolean(partner.plan_expires_at && Date.parse(partner.plan_expires_at) > Date.now());
      partnerPricing = {
        name: partner.company || partner.name,
        active,
        gatewayReady: active && Boolean(partner.gateway_key_id),
        prices: {
          150: partner.price_students_150 ?? null,
          400: partner.price_students_400 ?? null,
          600: partner.price_students_600 ?? null,
        },
      };
    }
  }
  return NextResponse.json({ school: { id: school.id, name: school.name, institutionType: school.institution_type, status: school.status, demoExpiresAt: school.demo_expires_at, subscriptionEndsAt: school.subscription_ends_at, demoExpired, subscriptionExpired: termExpired, renewal: !school.demo_only, canManagePlan: user.role === "school", partnerPricing, partnerPlanRequest } });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const couponCode = String(body.couponCode || "");
  const plan = getSchoolPlan(String(body.planCode || ""));
  if (!plan || plan.code === "custom" || !plan.seats) return NextResponse.json({ error: "Choose a standard annual plan. Contact Brainorax for a custom-capacity quote." }, { status: 400 });
  const { data: school, error: schoolError } = await supabase.from("schools").select("id,name,email,phone,institution_type,status,demo_only,demo_expires_at,payment_status,payment_order_id,subscription_ends_at,partner_id").eq("id", user.schoolId).maybeSingle();
  if (schoolError || !school) return NextResponse.json({ error: "Could not load this institution workspace." }, { status: 503 });
  if (school.partner_id) {
    const demoEnded = school.demo_only && (school.status !== "active" || !school.demo_expires_at || Date.parse(school.demo_expires_at) <= Date.now());
    const planEnded = !school.demo_only && Boolean(school.subscription_ends_at && Date.parse(school.subscription_ends_at) <= Date.now());
    if (!demoEnded && !planEnded) return NextResponse.json({ error: "Your partner plan request opens after the demo ends." }, { status: 409 });
    const { data: existing, error: existingError } = await supabase.from("partner_school_plan_requests").select("id,status").eq("school_id", school.id).in("status", ["requested", "funded", "checkout_pending"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (existingError) return NextResponse.json({ error: "Could not check the current school plan request." }, { status: 503 });
    if (existing && existing.status !== "requested") return NextResponse.json({ error: "This request is already funded or in checkout. Finish the current plan before changing it." }, { status: 409 });
    const write = existing
      ? await supabase.from("partner_school_plan_requests").update({ plan_code: plan.code, seats: plan.seats }).eq("id", existing.id).eq("status", "requested").select("id,request_expires_at").maybeSingle()
      : await supabase.from("partner_school_plan_requests").insert({ school_id: school.id, partner_id: school.partner_id, plan_code: plan.code, seats: plan.seats }).select("id,request_expires_at").single();
    if (write.error || !write.data) return NextResponse.json({ error: "Could not save this school plan request." }, { status: 503 });
    return NextResponse.json({ ok: true, requestId: write.data.id, planCode: plan.code, planName: plan.name, seats: plan.seats, status: "requested", expiresAt: write.data.request_expires_at, message: "Your plan choice is saved. Your partner can review it from the Schools page." }, { status: existing ? 200 : 201 });
  }
  const planAmount = getInstitutionPlanAmount(plan.code, school.institution_type);
  if (!planAmount) return NextResponse.json({ error: "This institution type does not have a valid annual price." }, { status: 400 });
  const demoEligible = school.demo_only && ["active", "paused"].includes(school.status);
  const termEnd = school.subscription_ends_at ? new Date(school.subscription_ends_at).getTime() : null;
  const renewalEligible = !school.demo_only && termEnd !== null && termEnd <= Date.now() && ["paid", "pending", "complimentary"].includes(school.payment_status);
  if (!demoEligible && !renewalEligible) return NextResponse.json({ error: "Only an active demo or an expired paid workspace can use this checkout." }, { status: 409 });
  let coupon: Awaited<ReturnType<typeof lookupSchoolCoupon>> | null = null;
  if (couponCode) {
    try { coupon = await lookupSchoolCoupon(couponCode, plan.code, school.institution_type); }
    catch (cause) { return NextResponse.json({ error: cause instanceof Error ? cause.message : "Invalid institution coupon." }, { status: 400 }); }
  }
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ error: "Online school checkout is not configured yet. Please contact Brainorax." }, { status: 503 });

  let order;
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const chargedAmount = coupon?.discountedAmount ?? planAmount;
    order = await razorpay.orders.create({
      amount: chargedAmount * 100,
      currency: "INR",
      receipt: `school_${school.id.slice(0, 12)}_${Date.now()}`,
      notes: { product: "brainorax_school_annual_plan", schoolId: school.id, planCode: plan.code, planAmount: String(chargedAmount), originalPlanAmount: String(planAmount), couponDiscountPercent: coupon ? "50" : "0", expectedStudents: String(plan.seats), institutionType: school.institution_type },
    });
    if (coupon) await reserveSchoolCoupon(coupon, school.id, order.id, plan.code);
  } catch (error) {
    console.error("School upgrade order creation failed:", error);
    return NextResponse.json({ error: "Could not start secure checkout. Please retry." }, { status: 502 });
  }
  let saveQuery = supabase.from("schools").update({
    plan_code: plan.code,
    plan_amount: coupon?.discountedAmount ?? planAmount,
    seat_limit: plan.seats,
    payment_status: "pending",
    payment_order_id: order.id,
  }).eq("id", school.id);
  // Keep the order-id compare-and-swap so a concurrent checkout cannot
  // overwrite a newer order, but don't reject checkout because unrelated
  // school status fields changed while Razorpay was creating the order.
  saveQuery = school.payment_order_id ? saveQuery.eq("payment_order_id", school.payment_order_id) : saveQuery.is("payment_order_id", null);
  const { data: saved, error: saveError } = await saveQuery.select("id").maybeSingle();
  if (saveError || !saved) {
    console.error("Could not save the school upgrade order:", {
      schoolId: school.id,
      orderId: order.id,
      message: saveError?.message ?? "School row changed before the order could be linked.",
      code: saveError?.code,
    });
    return NextResponse.json({ error: "The checkout order could not be linked to this workspace. Please retry." }, { status: 503 });
  }
  return NextResponse.json({
    ok: true,
    schoolId: school.id,
    institutionName: school.name,
    email: school.email,
    phone: school.phone,
    planName: plan.name,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId,
  });
}
