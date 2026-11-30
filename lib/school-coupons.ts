import { createHash } from "node:crypto";
import { supabase } from "@/lib/supabase";
import { getInstitutionPlanAmount, getSchoolPlan } from "@/lib/b2b-plans";

export function normalizeSchoolCoupon(code: string) {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function hashSchoolCoupon(code: string) {
  return createHash("sha256").update(normalizeSchoolCoupon(code)).digest("hex");
}

export async function lookupSchoolCoupon(code: string, planCode: string, institutionType = "school") {
  const plan = getSchoolPlan(planCode);
  const originalAmount = getInstitutionPlanAmount(planCode, institutionType);
  if (!plan || !originalAmount || planCode === "custom") throw new Error("Coupons are valid only for the fixed annual institution plans.");
  const normalized = normalizeSchoolCoupon(code);
  if (normalized.length < 8 || normalized.length > 16) throw new Error("Enter a valid institution coupon code.");

  const { data: coupon, error } = await supabase.from("school_plan_coupons")
    .select("id,discount_percent,eligible_plan_codes,max_redemptions,redeemed_count,is_active,expires_at")
    .eq("code_hash", hashSchoolCoupon(normalized)).maybeSingle();
  if (error) throw new Error("Institution coupon setup is unavailable. Apply migration 202611050004_school_plan_coupons.sql first.");
  if (!coupon || !coupon.is_active || (coupon.expires_at && new Date(coupon.expires_at).getTime() <= Date.now())) throw new Error("This institution coupon is invalid, inactive or expired.");
  if (!(coupon.eligible_plan_codes || []).includes(planCode)) throw new Error("This coupon does not apply to the selected plan.");

  const { count, error: reservationError } = await supabase.from("school_plan_coupon_redemptions")
    .select("id", { count: "exact", head: true })
    .eq("coupon_id", coupon.id)
    .or(`status.eq.redeemed,and(status.eq.reserved,reservation_expires_at.gt.${new Date().toISOString()})`);
  if (reservationError) throw new Error("Could not check the coupon usage limit. Please retry.");
  if ((count || 0) >= coupon.max_redemptions) throw new Error("This institution coupon has reached its use limit.");

  const discountedAmount = Math.round(originalAmount * (100 - Number(coupon.discount_percent)) / 100);
  return { couponId: coupon.id, codeHash: hashSchoolCoupon(normalized), percent: Number(coupon.discount_percent), originalAmount, discountedAmount };
}

export async function reserveSchoolCoupon(coupon: Awaited<ReturnType<typeof lookupSchoolCoupon>>, schoolId: string, orderId: string, planCode: string) {
  const { data, error } = await supabase.rpc("reserve_school_plan_coupon", {
    p_code_hash: coupon.codeHash,
    p_school_id: schoolId,
    p_order_id: orderId,
    p_plan_code: planCode,
    p_original_amount: coupon.originalAmount,
    p_charged_amount: coupon.discountedAmount,
  });
  if (error) throw new Error("Could not reserve this institution coupon. Apply migration 202611050004_school_plan_coupons.sql and retry.");
  if (!data?.ok) {
    const messages: Record<string, string> = {
      unavailable: "This institution coupon is inactive, expired or unavailable.",
      plan: "This coupon does not apply to the selected plan.",
      used: "This institution coupon has reached its use limit.",
    };
    throw new Error(messages[data?.reason] || "Could not reserve this institution coupon. Please retry.");
  }
}

export async function finalizeSchoolCoupon(schoolId: string, orderId: string, amount: number) {
  const { data, error } = await supabase.rpc("finalize_school_plan_coupon", {
    p_school_id: schoolId, p_order_id: orderId, p_charged_amount: amount,
  });
  if (error) throw new Error("Could not finalize the institution coupon. Payment activation will retry after the Supabase coupon migration is applied.");
  if (!data?.ok) throw new Error("The institution coupon reservation did not match the confirmed payment.");
}
