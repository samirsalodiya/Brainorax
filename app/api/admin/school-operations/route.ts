import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const [webhooksResult, couponResult, compResult, auditResult] = await Promise.all([
    supabase.from("school_payment_webhook_events")
      .select("event_id,event_type,order_id,payment_id,processing_status,error_message,received_at,processed_at")
      .order("received_at", { ascending: false }).limit(100),
    supabase.from("school_plan_coupon_redemptions")
      .select("id,coupon_id,school_id,order_id,plan_code,original_amount,charged_amount,status,created_at,redeemed_at")
      .order("created_at", { ascending: false }).limit(100),
    supabase.from("school_plan_comp_redemptions")
      .select("id,pass_id,school_id,plan_code,granted_amount,granted_until,created_at")
      .order("created_at", { ascending: false }).limit(100),
    supabase.from("school_admin_audit_logs")
      .select("id,actor_email,action,school_id,school_name,details,created_at")
      .order("created_at", { ascending: false }).limit(100),
  ]);

  const failure = webhooksResult.error || couponResult.error || compResult.error || auditResult.error;
  if (failure) {
    console.error("School operations read failed:", failure.message);
    return NextResponse.json({ error: "Could not load operations. Confirm migrations 202611050002, 202611050004, 202611050005, and 202611050006 are applied." }, { status: 503 });
  }

  const schoolIds = [...new Set([
    ...(couponResult.data || []).map((item) => item.school_id),
    ...(compResult.data || []).map((item) => item.school_id),
  ])];
  const couponIds = [...new Set((couponResult.data || []).map((item) => item.coupon_id))];
  const passIds = [...new Set((compResult.data || []).map((item) => item.pass_id))];
  const [schoolsResult, couponsResult, passesResult] = await Promise.all([
    schoolIds.length ? supabase.from("schools").select("id,name,email").in("id", schoolIds) : Promise.resolve({ data: [], error: null }),
    couponIds.length ? supabase.from("school_plan_coupons").select("id,label,discount_percent").in("id", couponIds) : Promise.resolve({ data: [], error: null }),
    passIds.length ? supabase.from("school_plan_comp_passes").select("id,label").in("id", passIds) : Promise.resolve({ data: [], error: null }),
  ]);
  const lookupError = schoolsResult.error || couponsResult.error || passesResult.error;
  if (lookupError) {
    console.error("School operations labels read failed:", lookupError.message);
    return NextResponse.json({ error: "Could not load institution and grant labels." }, { status: 503 });
  }

  const schoolNames = new Map((schoolsResult.data || []).map((school) => [school.id, school.name]));
  const couponLabels = new Map((couponsResult.data || []).map((coupon) => [coupon.id, { label: coupon.label, discountPercent: coupon.discount_percent }]));
  const passLabels = new Map((passesResult.data || []).map((pass) => [pass.id, pass.label]));
  return NextResponse.json({
    webhooks: webhooksResult.data || [],
    auditLog: auditResult.data || [],
    couponRedemptions: (couponResult.data || []).map((item) => ({ ...item, school_name: schoolNames.get(item.school_id) || "Institution", coupon_label: couponLabels.get(item.coupon_id)?.label || "50% coupon", discount_percent: couponLabels.get(item.coupon_id)?.discountPercent ?? 50 })),
    complimentaryGrants: (compResult.data || []).map((item) => ({ ...item, school_name: schoolNames.get(item.school_id) || "Institution", pass_label: passLabels.get(item.pass_id) || "Complimentary pass" })),
  });
}
