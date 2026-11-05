import { randomBytes, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { recordSchoolAdminAction } from "@/lib/school-admin-audit";

const ELIGIBLE = new Set(["students_100", "students_300", "students_500"]);

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { data, error } = await supabase.from("school_plan_coupons")
    .select("id,label,discount_percent,eligible_plan_codes,max_redemptions,redeemed_count,is_active,expires_at,created_at")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load institution coupons. Apply migration 202611050004_school_plan_coupons.sql first." }, { status: 503 });
  return NextResponse.json({ coupons: data || [] });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const label = String(body.label || "Institution promotion").trim().slice(0, 100) || "Institution promotion";
  const maxRedemptions = Number(body.maxRedemptions || 1);
  const eligiblePlanCodes = Array.isArray(body.eligiblePlanCodes)
    ? [...new Set(body.eligiblePlanCodes.map(String).filter((code: string) => ELIGIBLE.has(code)))]
    : [];
  const expiresAt = body.expiresAt ? new Date(String(body.expiresAt)) : null;
  if (!Number.isSafeInteger(maxRedemptions) || maxRedemptions < 1 || maxRedemptions > 100000 || eligiblePlanCodes.length === 0) {
    return NextResponse.json({ error: "Choose at least one fixed plan and a use limit from 1 to 100,000." }, { status: 400 });
  }
  if (body.expiresAt && (!expiresAt || Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now())) {
    return NextResponse.json({ error: "Coupon expiry must be a future date and time." }, { status: 400 });
  }
  const code = `SCH${randomBytes(6).toString("hex").toUpperCase()}`;
  const codeHash = createHash("sha256").update(code).digest("hex");
  const { data, error } = await supabase.from("school_plan_coupons").insert({
    code_hash: codeHash, label, discount_percent: 50, eligible_plan_codes: eligiblePlanCodes,
    max_redemptions: maxRedemptions, created_by: user.id, expires_at: expiresAt?.toISOString() || null,
  }).select("id,label,discount_percent,eligible_plan_codes,max_redemptions,redeemed_count,is_active,expires_at,created_at").single();
  if (error) return NextResponse.json({ error: "Could not create the coupon. Apply migration 202611050004_school_plan_coupons.sql first." }, { status: 503 });
  await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: "institution_coupon_issued", details: { couponId: data.id, label, eligiblePlanCodes, maxRedemptions, expiresAt: expiresAt?.toISOString() || null, discountPercent: 50 } });
  return NextResponse.json({ coupon: data, code }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const id = String(body.id || "");
  if (!id || typeof body.isActive !== "boolean") return NextResponse.json({ error: "Choose a coupon and its active state." }, { status: 400 });
  const { data, error } = await supabase.from("school_plan_coupons").update({ is_active: body.isActive })
    .eq("id", id).select("id,is_active").maybeSingle();
  if (error || !data) return NextResponse.json({ error: "Could not update this institution coupon." }, { status: 503 });
  await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: body.isActive ? "institution_coupon_activated" : "institution_coupon_deactivated", details: { couponId: id } });
  return NextResponse.json({ ok: true, ...data });
}
