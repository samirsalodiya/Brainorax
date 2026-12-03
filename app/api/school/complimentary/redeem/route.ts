import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getInstitutionPlanAmount, getSchoolPlan } from "@/lib/b2b-plans";
import { hashSecret } from "@/lib/secret-hash";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);
const normalize = (code: string) => code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.institutionName || "").trim().slice(0, 140);
  const contactName = String(body.contactName || "").trim().slice(0, 100);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const institutionType = String(body.institutionType || "");
  const code = normalize(String(body.code || ""));
  const selected = Array.isArray(body.categories) ? [...new Set(body.categories.map(String).filter((item: string) => categories.has(item)))] : [];
  const plan = getSchoolPlan(String(body.planCode || ""));
  if (!name || !contactName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10 || password.length < 8 || password.length > 128 || !["school", "college", "university", "institute"].includes(institutionType) || selected.length === 0) {
    return NextResponse.json({ error: "Complete institution details, choose at least one assessment track, and set a password of 8 or more characters." }, { status: 400 });
  }
  const planAmount = getInstitutionPlanAmount(plan?.code || "", institutionType);
  if (!plan || plan.code === "custom" || !planAmount || !plan.seats) return NextResponse.json({ error: "Complimentary passes are available only for fixed annual plans." }, { status: 400 });
  if (!/^SCHFREE[A-F0-9]{12}$/.test(code)) {
    return NextResponse.json({ error: "This is not a school complimentary pass. Use the SCHFREE code issued from Admin → School Partners → Plans & seats; learner free-access codes and coupons cannot activate an institution plan." }, { status: 400 });
  }

  const schoolSecret = hashSecret(password);
  const principalSecret = hashSecret(password);
  const slugBase = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const schoolId = randomUUID();
  const principalId = randomUUID();
  const tenantSlug = `${slugBase}-${randomBytes(3).toString("hex")}`;
  const codeHash = createHash("sha256").update(code).digest("hex");
  const { data, error } = await supabase.rpc("redeem_school_plan_comp_pass", {
    p_code_hash: codeHash,
    p_school: { id: schoolId, name, principal_name: contactName, phone, email, institution_type: institutionType, password_hash: schoolSecret.hash, password_salt: schoolSecret.salt },
    p_principal: { id: principalId, name: contactName, phone, password_hash: principalSecret.hash, password_salt: principalSecret.salt },
    p_categories: selected,
    p_tenant_slug: tenantSlug,
    p_plan_code: plan.code,
    p_plan_amount: planAmount,
    p_seat_limit: plan.seats,
  });
  if (error) {
    const message = `${error.message} ${error.details || ""}`;
    if (message.includes("SCHOOL_COMP_PASS_INVALID")) return NextResponse.json({ error: "This complimentary pass is inactive, expired, or invalid." }, { status: 400 });
    if (message.includes("SCHOOL_COMP_PASS_PLAN")) return NextResponse.json({ error: "This pass is not valid for the selected plan. Choose an eligible plan or contact Brainorax." }, { status: 400 });
    if (message.includes("SCHOOL_COMP_PASS_USED")) return NextResponse.json({ error: "This complimentary pass has reached its redemption limit." }, { status: 409 });
    if (message.includes("SCHOOL_COMP_ACCOUNT_EXISTS")) return NextResponse.json({ error: "An institution workspace already uses this work email. Sign in to that workspace or use another work email." }, { status: 409 });
    if (error.code === "23505") {
      const { data: matchingSchools, error: matchingSchoolError } = await supabase.from("schools")
        .select("id,email").ilike("email", email).limit(20);
      const exactSchoolExists = !matchingSchoolError && (matchingSchools || []).some((school) => school.email?.trim().toLowerCase() === email);
      if (exactSchoolExists) return NextResponse.json({ error: "An institution workspace already uses this work email. Sign in to that workspace." }, { status: 409 });
      console.error("School complimentary redemption hit a non-email unique constraint:", error.message, error.details);
      return NextResponse.json({ error: "Activation conflicted with an existing database record, but this work email is not registered to an institution. Please retry once; if it continues, contact Brainorax support." }, { status: 409 });
    }
    if (message.includes("SCHOOL_COMP_PLAN_INVALID") || message.includes("SCHOOL_COMP_DETAILS_INVALID")) return NextResponse.json({ error: "The selected plan or institution details are invalid." }, { status: 400 });
    console.error("School complimentary pass redemption failed:", error.message);
    return NextResponse.json({ error: "Complimentary activation is not ready. Apply migration 202611050005_school_plan_comp_passes.sql in Supabase, then retry." }, { status: 503 });
  }
  await setSession(String(data?.principal_user_id || principalId));
  return NextResponse.json({ ok: true, redirect: "/school/dashboard", subscriptionEndsAt: data?.subscription_ends_at, paymentStatus: "complimentary" }, { status: 201 });
}
