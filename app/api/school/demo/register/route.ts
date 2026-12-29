import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashSecret, verifySecret } from "@/lib/secret-hash";
import { setSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.institutionName || "").trim().slice(0, 140);
  const contactName = String(body.contactName || "").trim().slice(0, 100);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");
  const submittedInstitutionType = String(body.institutionType || "");
  // "Institute" is a registration-facing label; store it as the existing
  // university type so older deployed database constraints/RPCs can create
  // the account without a separate schema rollout.
  const institutionType = submittedInstitutionType === "institute" ? "university" : submittedInstitutionType;
  const selected = Array.isArray(body.categories) ? [...new Set(body.categories.map(String).filter((item: string) => categories.has(item)))] : [];
  if (!name || !contactName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10 || password.length < 8 || password.length > 128 || !["school", "college", "university"].includes(institutionType) || selected.length === 0) {
    return NextResponse.json({ error: "Enter the institution and contact names, a valid work email, a 10-digit WhatsApp number, at least one assessment category, and a password of 8 or more characters." }, { status: 400 });
  }

  // A principal workspace is identified by its work email. Phone numbers can
  // be shared with learner accounts or another institution's principal.
  const { data: byEmail, error: schoolLookupError } = await supabase.from("schools")
    .select("id,name,principal_name,email,phone,password,password_hash,password_salt,status,demo_only,demo_expires_at,payment_status,subscription_ends_at,created_at")
    .ilike("email", email).limit(20);
  if (schoolLookupError) {
    return NextResponse.json({ error: "Could not check for an existing school account. Please retry." }, { status: 503 });
  }
  const schoolCandidates = (byEmail || [])
    .filter((school) => {
      const identityMatches = school.email?.trim().toLowerCase() === email;
      const passwordMatches = school.password === password || verifySecret(password, school.password_hash, school.password_salt);
      return identityMatches && passwordMatches;
    })
    .sort((a, b) => {
      if ((a.status === "active") !== (b.status === "active")) return a.status === "active" ? -1 : 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  const existingSchool = schoolCandidates[0];
  if (existingSchool) {
    const { data: principals, error: principalError } = await supabase.from("users").select("id")
      .eq("school_id", existingSchool.id).eq("role", "school").limit(1);
    if (principalError) {
      console.error("Existing school principal account lookup failed:", principalError.message);
      return NextResponse.json({ error: "Could not load the existing principal login. Please retry." }, { status: 503 });
    }
    let principalId = principals?.[0]?.id as string | undefined;
    if (!principalId) {
      const credentials = verifySecret(password, existingSchool.password_hash, existingSchool.password_salt)
        ? { hash: existingSchool.password_hash, salt: existingSchool.password_salt }
        : hashSecret(password);
      const { error: schoolPasswordError } = await supabase.from("schools").update({
        password: null, password_hash: credentials.hash, password_salt: credentials.salt,
      }).eq("id", existingSchool.id);
      if (schoolPasswordError) {
        console.error("Existing school password migration failed:", schoolPasswordError.message);
        return NextResponse.json({ error: "This school workspace needs administrator recovery before sign-in." }, { status: 503 });
      }
      const newPrincipalId = randomUUID();
      const { data: createdPrincipal, error: createPrincipalError } = await supabase.from("users").insert({
        id: newPrincipalId,
        name: existingSchool.principal_name || contactName,
        phone: String(existingSchool.phone || phone).replace(/\D/g, ""),
        whatsapp: String(existingSchool.phone || phone).replace(/\D/g, ""),
        class_grade: "-",
        email: existingSchool.email || email,
        marketing_consent: false,
        partner_sharing_consent: false,
        data_use_consent: false,
        school_name: existingSchool.name || name,
        role: "school",
        referral_code: null,
        referred_by_code: null,
        wallet_balance: 0,
        referral_count: 0,
        pending_referrals: 0,
        pin: null,
        pin_hash: null,
        pin_salt: null,
        login_password_hash: credentials.hash,
        login_password_salt: credentials.salt,
        school_id: existingSchool.id,
        created_at: new Date().toISOString(),
      }).select("id").single();
      if (createPrincipalError || !createdPrincipal?.id) {
        // A second submission may have repaired the same account concurrently.
        const { data: recoveredPrincipals, error: retryError } = await supabase.from("users").select("id")
          .eq("school_id", existingSchool.id).eq("role", "school").limit(1);
        if (retryError || !recoveredPrincipals?.[0]?.id) {
          console.error("Existing school principal recovery failed:", createPrincipalError?.message, retryError?.message);
          return NextResponse.json({ error: "Could not restore the principal login for this school account. Please retry or contact Brainorax support." }, { status: 503 });
        }
        principalId = String(recoveredPrincipals[0].id);
      } else {
        principalId = String(createdPrincipal.id);
      }
    }
    await setSession(principalId);
    const demoExpired = Boolean(existingSchool.demo_only && (existingSchool.status !== "active" || !existingSchool.demo_expires_at || new Date(existingSchool.demo_expires_at).getTime() <= Date.now()));
    const planExpired = Boolean(["paid", "pending", "complimentary"].includes(existingSchool.payment_status || "") && existingSchool.subscription_ends_at && new Date(existingSchool.subscription_ends_at).getTime() <= Date.now());
    return NextResponse.json({ ok: true, existing: true, redirect: demoExpired || planExpired ? "/school/upgrade" : "/school/dashboard" });
  }

  const schoolSecret = hashSecret(password);
  const principalSecret = hashSecret(password);
  const slugBase = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const schoolId = randomUUID();
  const principalId = randomUUID();
  const tenantSlug = `${slugBase}-${randomBytes(3).toString("hex")}`;
  const { data, error } = await supabase.rpc("create_school_self_serve_demo", {
    p_school: { id: schoolId, name, principal_name: contactName, phone, email, institution_type: institutionType, password_hash: schoolSecret.hash, password_salt: schoolSecret.salt },
    p_principal: { id: principalId, name: contactName, phone, password_hash: principalSecret.hash, password_salt: principalSecret.salt },
    p_categories: selected,
    p_tenant_slug: tenantSlug,
  });
  if (error) {
    const message = `${error.message} ${error.details || ""}`;
    if (message.includes("SCHOOL_DEMO_ACCOUNT_EXISTS")) return NextResponse.json({ error: "A school workspace already uses this work email. Sign in to reopen that workspace or use a different work email." }, { status: 409 });
    if (error.code === "23505") {
      const { data: matchingSchools, error: matchingSchoolError } = await supabase.from("schools")
        .select("id,email").ilike("email", email).limit(20);
      const exactSchoolExists = !matchingSchoolError && (matchingSchools || []).some((school) => school.email?.trim().toLowerCase() === email);
      if (exactSchoolExists) return NextResponse.json({ error: "A school workspace already uses this work email. Sign in to reopen that workspace." }, { status: 409 });
      console.error("School demo registration hit a non-email unique constraint:", error.message, error.details);
      return NextResponse.json({ error: "Registration conflicted with an existing database record, but this work email is not registered to a school. Please retry once; if it continues, contact Brainorax support with the time of the attempt." }, { status: 409 });
    }
    if (message.includes("SCHOOL_DEMO_DETAILS_INVALID")) return NextResponse.json({ error: "Choose a valid institution type and assessment track." }, { status: 400 });
    console.error("School self-serve demo registration failed:", error.message);
    return NextResponse.json({ error: "The school demo setup is not ready. Apply migration 202611050001_school_self_serve_two_day_demo.sql in Supabase, then retry." }, { status: 503 });
  }
  await setSession(String(data?.principal_user_id || principalId));
  return NextResponse.json({ ok: true, redirect: "/school/dashboard", demoExpiresAt: data?.demo_expires_at }, { status: 201 });
}
