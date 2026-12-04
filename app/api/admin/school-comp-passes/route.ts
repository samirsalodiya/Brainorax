import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { recordSchoolAdminAction } from "@/lib/school-admin-audit";
import { decryptSchoolGatewaySecret, encryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";

const ELIGIBLE = new Set(["students_100", "students_300", "students_500"]);
const normalize = (code: string) => code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { data, error } = await supabase.from("school_plan_comp_passes")
    .select("id,label,code_encrypted,eligible_plan_codes,max_redemptions,redeemed_count,is_active,expires_at,created_at")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load complimentary passes. Apply migration 202612050001_persist_school_comp_pass_codes.sql first." }, { status: 503 });
  try {
    return NextResponse.json({ passes: (data || []).map(({ code_encrypted, ...pass }) => ({ ...pass, code: code_encrypted ? decryptSchoolGatewaySecret(code_encrypted) : null })) });
  } catch {
    return NextResponse.json({ error: "Could not decrypt complimentary pass codes. Check the configured school encryption key." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const label = String(body.label || "Institution complimentary plan").trim().slice(0, 100) || "Institution complimentary plan";
  const maxRedemptions = Number(body.maxRedemptions || 1);
  const eligiblePlanCodes = Array.isArray(body.eligiblePlanCodes)
    ? [...new Set(body.eligiblePlanCodes.map(String).filter((code: string) => ELIGIBLE.has(code)))]
    : [];
  const expiresAt = body.expiresAt ? new Date(String(body.expiresAt)) : null;
  if (!Number.isSafeInteger(maxRedemptions) || maxRedemptions < 1 || maxRedemptions > 100000 || eligiblePlanCodes.length === 0) {
    return NextResponse.json({ error: "Choose at least one fixed plan and a use limit from 1 to 100,000." }, { status: 400 });
  }
  if (body.expiresAt && (!expiresAt || Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now())) {
    return NextResponse.json({ error: "Pass expiry must be a future date and time." }, { status: 400 });
  }
  const code = `SCHFREE${randomBytes(6).toString("hex").toUpperCase()}`;
  const codeHash = createHash("sha256").update(normalize(code)).digest("hex");
  let codeEncrypted: string;
  try { codeEncrypted = encryptSchoolGatewaySecret(code); }
  catch { return NextResponse.json({ error: "Complimentary pass encryption is unavailable. Check the configured school encryption key." }, { status: 503 }); }
  const { data, error } = await supabase.from("school_plan_comp_passes").insert({
    code_hash: codeHash, code_encrypted: codeEncrypted, label, eligible_plan_codes: eligiblePlanCodes,
    max_redemptions: maxRedemptions, created_by: user.id, expires_at: expiresAt?.toISOString() || null,
  }).select("id,label,eligible_plan_codes,max_redemptions,redeemed_count,is_active,expires_at,created_at").single();
  if (error) return NextResponse.json({ error: "Could not create the complimentary pass. Apply migration 202612050001_persist_school_comp_pass_codes.sql first." }, { status: 503 });
  await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: "institution_complimentary_pass_issued", details: { passId: data.id, label, eligiblePlanCodes, maxRedemptions, expiresAt: expiresAt?.toISOString() || null } });
  return NextResponse.json({ pass: { ...data, code }, code }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const id = String(body.id || "");
  if (id && typeof body.code === "string") {
    const code = normalize(body.code);
    if (!/^SCHFREE[A-F0-9]{12}$/.test(code)) return NextResponse.json({ error: "Enter the complete SCHFREE code with its 12-character suffix." }, { status: 400 });
    const codeHash = createHash("sha256").update(code).digest("hex");
    const { data: pass, error: passError } = await supabase.from("school_plan_comp_passes").select("code_hash,code_encrypted").eq("id", id).maybeSingle();
    if (passError || !pass) return NextResponse.json({ error: "Could not find this complimentary pass." }, { status: 404 });
    if (pass.code_hash !== codeHash) return NextResponse.json({ error: "That code does not match this complimentary pass." }, { status: 400 });
    let codeEncrypted: string;
    try { codeEncrypted = encryptSchoolGatewaySecret(code); }
    catch { return NextResponse.json({ error: "Complimentary pass encryption is unavailable. Check the configured school encryption key." }, { status: 503 }); }
    const { error } = await supabase.from("school_plan_comp_passes").update({ code_encrypted: codeEncrypted }).eq("id", id);
    if (error) return NextResponse.json({ error: "Could not save the recoverable pass code. Apply migration 202612050001_persist_school_comp_pass_codes.sql first." }, { status: 503 });
    await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: "institution_complimentary_pass_code_recovered", details: { passId: id } });
    return NextResponse.json({ ok: true, id, code });
  }
  if (!id || typeof body.isActive !== "boolean") return NextResponse.json({ error: "Choose a pass and its active state." }, { status: 400 });
  const { data, error } = await supabase.from("school_plan_comp_passes").update({ is_active: body.isActive })
    .eq("id", id).select("id,is_active").maybeSingle();
  if (error || !data) return NextResponse.json({ error: "Could not update this complimentary pass." }, { status: 503 });
  await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: body.isActive ? "institution_complimentary_pass_activated" : "institution_complimentary_pass_deactivated", details: { passId: id } });
  return NextResponse.json({ ok: true, ...data });
}
