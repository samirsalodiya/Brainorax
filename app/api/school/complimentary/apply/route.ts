import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSchoolPlan } from "@/lib/b2b-plans";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const normalize = (value: string) => value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) return NextResponse.json({ error: "Principal login required." }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const code = normalize(String(body.code || ""));
  const planCode = String(body.planCode || "");
  const plan = getSchoolPlan(planCode);
  if (!/^SCHFREE[A-F0-9]{12}$/.test(code)) return NextResponse.json({ error: "Enter the complete SCHFREE complimentary pass issued by Brainorax." }, { status: 400 });
  if (!plan || plan.code === "custom" || !plan.seats) return NextResponse.json({ error: "Choose a standard eligible school plan." }, { status: 400 });

  const codeHash = createHash("sha256").update(code).digest("hex");
  const { data, error } = await supabase.rpc("apply_school_plan_comp_pass_to_workspace", {
    p_code_hash: codeHash,
    p_school_id: user.schoolId,
    p_plan_code: plan.code,
  });
  if (error) {
    const message = `${error.message} ${error.details || ""}`;
    if (message.includes("SCHOOL_COMP_PASS_INVALID")) return NextResponse.json({ error: "This complimentary pass is inactive, expired, or invalid." }, { status: 400 });
    if (message.includes("SCHOOL_COMP_PASS_PLAN")) return NextResponse.json({ error: "This pass does not include the selected plan size. Choose an eligible plan." }, { status: 400 });
    if (message.includes("SCHOOL_COMP_PASS_USED")) return NextResponse.json({ error: "This pass has no uses remaining, or this school has already redeemed it. Each school can use a pass once; remaining uses are for other school accounts." }, { status: 409 });
    if (message.includes("SCHOOL_COMP_WORKSPACE_ACTIVE")) return NextResponse.json({ error: "This workspace already has active paid or complimentary access." }, { status: 409 });
    if (message.includes("SCHOOL_COMP_WORKSPACE_INVALID")) return NextResponse.json({ error: "Could not find the principal’s institution workspace." }, { status: 404 });
    console.error("Existing school complimentary pass application failed:", error.message);
    if (["PGRST202", "42883", "42P01", "42703"].includes(error.code || "")) return NextResponse.json({ error: "Complimentary activation is not ready. Apply migration 202612070002_fix_existing_workspace_complimentary_pass_activation.sql in Supabase, then retry." }, { status: 503 });
    return NextResponse.json({ error: "Could not activate this pass. Check that the workspace is eligible and the code includes remaining uses, then retry." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, redirect: "/school/dashboard", subscriptionEndsAt: data?.subscription_ends_at, planCode: data?.plan_code, seatLimit: data?.seat_limit }, { status: 200 });
}
