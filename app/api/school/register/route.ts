import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { id, iso } from "@/lib/db";
import { getInstitutionPlanAmount, getSchoolPlan } from "@/lib/b2b-plans";
import { hashSecret, verifySecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";
import { lookupSchoolCoupon, reserveSchoolCoupon } from "@/lib/school-coupons";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const institutionName = String(body.institutionName || "").trim().slice(0, 140);
  const contactName = String(body.contactName || "").trim().slice(0, 100);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const submittedInstitutionType = String(body.institutionType || "");
  // "Institute" is a registration-facing label; store it as the existing
  // university type so older deployed database constraints can accept it.
  const institutionType = submittedInstitutionType === "institute" ? "university" : submittedInstitutionType;
  const categoriesRequested = Array.isArray(body.categories)
    ? [...new Set(body.categories.map(String).filter((value: string) => categories.has(value)))]
    : [];
  const plan = getSchoolPlan(String(body.planCode || ""));
  const expectedStudents = plan?.seats ?? Number(body.expectedStudents);
  const password = String(body.password || "");
  const couponCode = String(body.couponCode || "");
  const note = String(body.message || "").trim().slice(0, 1000);

  if (!institutionName || !contactName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10 || !["school", "college", "university"].includes(institutionType)) {
    return NextResponse.json({ error: "Enter the institution, contact name, valid work email, institution type and 10-digit phone." }, { status: 400 });
  }
  const planAmount = getInstitutionPlanAmount(String(body.planCode || ""), institutionType);
  if (!plan || (!planAmount && plan.code !== "custom") || categoriesRequested.length === 0 || !Number.isInteger(expectedStudents) || expectedStudents < 1 || expectedStudents > 100000) {
    return NextResponse.json({ error: "Choose a plan and at least one assessment category." }, { status: 400 });
  }
  if (couponCode && plan.code === "custom") return NextResponse.json({ error: "Institution coupons apply to fixed-capacity plans; request a custom quote without a coupon." }, { status: 400 });
  if (plan.code === "custom") {
    if (expectedStudents < 601) return NextResponse.json({ error: "The custom plan is for more than 600 students." }, { status: 400 });
    const { error } = await supabase.from("school_partner_requests").insert({
      institution_name: institutionName, contact_name: contactName, email, phone,
      institution_type: institutionType, requested_categories: categoriesRequested,
      expected_students: expectedStudents, plan_code: plan.code, plan_amount: null,
      message: note || "Custom capacity request from School Plans page.",
    });
    if (error) return NextResponse.json({ error: error.code === "23505" ? "A pending request already exists for this email." : "Could not submit the custom plan request." }, { status: error.code === "23505" ? 409 : 503 });
    return NextResponse.json({ ok: true, custom: true, message: "Custom annual plan request received. Brainorax will review it and share a quote and payment steps using the contact details you provided. This step is handled manually; the workspace activates after payment is verified." }, { status: 201 });
  }
  if (!planAmount) return NextResponse.json({ error: "This institution type does not have a valid annual price." }, { status: 400 });
  if (password.length < 8 || password.length > 128) return NextResponse.json({ error: "Set a principal password with at least 8 characters." }, { status: 400 });

  const { data: existing, error: existingError } = await supabase.from("schools").select("id,status,payment_status,password_hash,password_salt")
    .eq("email", email).maybeSingle();
  if (existingError) return NextResponse.json({ error: "Could not check existing institution accounts. Please retry." }, { status: 503 });
  if (existing && (existing.status !== "paused" || existing.payment_status !== "pending" || !verifySecret(password, existing.password_hash, existing.password_salt))) {
    return NextResponse.json({ error: "This work email already has an institution account or pending checkout. Sign in or use the same password to resume checkout." }, { status: 409 });
  }
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ error: "Online school checkout is not configured yet. Please contact Brainorax." }, { status: 503 });

  const credentials = hashSecret(password);
  const schoolId = existing?.id || id();
  const slugBase = institutionName.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const tenantSlug = existing?.id ? undefined : `${slugBase}-${randomBytes(3).toString("hex")}`;
  const row = {
    id: schoolId, name: institutionName, principal_name: contactName, phone, email,
    password: null, password_hash: credentials.hash, password_salt: credentials.salt,
    institution_type: institutionType, enabled_categories: categoriesRequested,
    seat_limit: expectedStudents, status: "paused", tenant_slug: tenantSlug,
    plan_code: plan.code, plan_amount: planAmount, payment_status: "pending", created_at: existing ? undefined : iso(),
  };
  let coupon: Awaited<ReturnType<typeof lookupSchoolCoupon>> | null = null;
  if (couponCode) {
    try { coupon = await lookupSchoolCoupon(couponCode, plan.code, institutionType); }
    catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid institution coupon." }, { status: 400 }); }
  }
  const { error: saveError } = await supabase.from("schools").upsert(row);
  if (saveError) {
    console.error("School self-service registration failed:", saveError.message);
    return NextResponse.json({ error: "Could not save the school account. Apply the school onboarding migrations in Supabase, then retry." }, { status: 503 });
  }
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const chargedAmount = coupon?.discountedAmount ?? planAmount;
    const order = await razorpay.orders.create({
      amount: chargedAmount * 100, currency: "INR",
      receipt: `school_${schoolId.slice(0, 12)}_${Date.now()}`,
      notes: { product: "brainorax_school_annual_plan", schoolId, planCode: plan.code, planAmount: String(chargedAmount), originalPlanAmount: String(planAmount), couponDiscountPercent: coupon ? "50" : "0", expectedStudents: String(expectedStudents), institutionType },
    });
    if (coupon) await reserveSchoolCoupon(coupon, schoolId, order.id, plan.code);
    const { error: orderSaveError } = await supabase.from("schools").update({ payment_order_id: order.id, plan_amount: chargedAmount }).eq("id", schoolId).eq("payment_status", "pending");
    if (orderSaveError) {
      console.error("Could not save the Razorpay school order ID:", orderSaveError.message);
      if (orderSaveError.message.includes("payment_order_id") || orderSaveError.code === "PGRST204" || orderSaveError.code === "42703") {
        return NextResponse.json({ error: "School payment setup is incomplete in Supabase. Run migration 202610300003_school_self_service.sql, then retry checkout." }, { status: 503 });
      }
      throw orderSaveError;
    }
    return NextResponse.json({ ok: true, schoolId, orderId: order.id, amount: order.amount, currency: order.currency, keyId, institutionName, contactName, email, phone, planName: plan.name });
  } catch (error) {
    console.error("School Razorpay order creation failed:", error);
    return NextResponse.json({ error: "School details are saved, but checkout could not start. Return to this page and use the same email and password to try again." }, { status: 502 });
  }
}
