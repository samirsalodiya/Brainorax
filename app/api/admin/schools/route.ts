import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { randomBytes } from "node:crypto";
import { hashSecret } from "@/lib/secret-hash";
import { getSchoolPlan, schoolSubscriptionEnd } from "@/lib/b2b-plans";
import Razorpay from "razorpay";
import { recordSchoolAdminAction } from "@/lib/school-admin-audit";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const [{ data: requests, error: requestError }, { data: partnerRows, error: partnerError }, data] = await Promise.all([
    supabase.from("school_partner_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("partners").select("id,name,company,email,phone,status,plan_code,plan_expires_at,created_at").order("created_at", { ascending: false }),
    withDb((db) => {
    const studentsBySchool = new Map<string, number>();
    const linkedStudentsBySchool = new Map<string, number>();
    for (const student of db.schoolStudents) {
      studentsBySchool.set(student.schoolId, (studentsBySchool.get(student.schoolId) || 0) + 1);
      if (student.userId) {
        linkedStudentsBySchool.set(student.schoolId, (linkedStudentsBySchool.get(student.schoolId) || 0) + 1);
      }
    }

    const schools = db.schools.map((school) => ({
      id: school.id,
      partnerId: school.partnerId || null,
      name: school.name,
      principalName: school.principalName,
      email: school.email,
      phone: school.phone,
      createdAt: school.createdAt,
      institutionType: school.institutionType || "school",
      enabledCategories: school.enabledCategories || [],
      seatLimit: school.seatLimit ?? null,
      status: school.status || "active",
      demoOnly: Boolean(school.demoOnly),
      demoExpiresAt: school.demoExpiresAt || "",
      tenantSlug: school.tenantSlug || "",
      planCode: school.planCode || "legacy",
      planAmount: school.planAmount ?? null,
      paymentStatus: school.paymentStatus || "legacy",
      paymentReference: school.paymentReference || "",
      paymentLinkId: school.paymentLinkId || "",
      paymentLinkUrl: school.paymentLinkUrl || "",
      subscriptionStartedAt: school.subscriptionStartedAt || "",
      subscriptionEndsAt: school.subscriptionEndsAt || "",
      teacherCount: db.users.filter((member) => member.schoolId === school.id && member.role === "teacher").length,
      studentCount: studentsBySchool.get(school.id) || 0,
      linkedStudentCount: linkedStudentsBySchool.get(school.id) || 0,
      customDomain: (school as typeof school & { custom_domain?: string | null }).custom_domain || null,
      domainVerified: (school as typeof school & { domain_verified?: boolean }).domain_verified || false,
    }));
    const schoolNames = new Map(schools.map((school) => [school.id, school.name]));
    const rosters = db.schoolStudents.map((student) => ({
      id: student.id,
      schoolId: student.schoolId,
      schoolName: schoolNames.get(student.schoolId) || "Institution",
      name: student.name,
      classGrade: student.classGrade,
      phone: student.phone,
      userId: student.userId || null,
      userEmail: student.userId ? db.users.find((member) => member.id === student.userId)?.email || null : null,
    }));
    const teachers = db.users.filter((member) => member.role === "teacher" && member.schoolId).map((teacher) => ({
      id: teacher.id,
      schoolId: teacher.schoolId || "",
      schoolName: schoolNames.get(teacher.schoolId || "") || "Institution",
      name: teacher.name,
      email: teacher.email || "",
      phone: teacher.phone,
    }));

    return {
      schools,
      rosters,
      teachers,
      summary: {
        instituteCount: schools.length,
        rosteredStudents: db.schoolStudents.length,
        linkedStudents: db.schoolStudents.filter((student) => Boolean(student.userId)).length,
      },
    };
  })
  ]);
  if (requestError) return NextResponse.json({ error: "B2B setup is waiting for its Supabase migrations. In Supabase SQL Editor, run 202610300001_school_partner_onboarding.sql, then 202610300002_school_plan_pricing.sql, and refresh this page." }, { status: 503 });
  if (partnerError) return NextResponse.json({ error: "Could not load partner accounts for this workspace." }, { status: 503 });

  return NextResponse.json({ ...data, partners: partnerRows || [], requests: requests || [] });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const requestId = String(body.requestId || "");
  const decision = String(body.decision || "");
  if (decision === "update_access") {
    const schoolId = String(body.schoolId || "");
    const status = String(body.status || "");
    const expiresAt = String(body.expiresAt || "");
    if (!schoolId || !["active", "paused"].includes(status)) return NextResponse.json({ error: "Choose an institution and a valid access status." }, { status: 400 });
    const { data: school, error: readError } = await supabase.from("schools").select("id,name,demo_only,status,demo_expires_at,subscription_ends_at").eq("id", schoolId).maybeSingle();
    if (readError || !school) return NextResponse.json({ error: "Could not find this institution." }, { status: 404 });
    const parsedExpiry = expiresAt ? new Date(expiresAt) : null;
    if (expiresAt && (!parsedExpiry || Number.isNaN(parsedExpiry.getTime()))) return NextResponse.json({ error: "Enter a valid expiry date and time." }, { status: 400 });
    if (status === "active" && school.demo_only && (!parsedExpiry || parsedExpiry.getTime() <= Date.now())) return NextResponse.json({ error: "Set a future demo expiry before reactivating this demo workspace." }, { status: 400 });
    const patch: Record<string, unknown> = { status };
    if (school.demo_only) patch.demo_expires_at = parsedExpiry?.toISOString() ?? null;
    else if (expiresAt) patch.subscription_ends_at = parsedExpiry?.toISOString();
    const { error } = await supabase.from("schools").update(patch).eq("id", schoolId);
    if (error) return NextResponse.json({ error: "Could not update institution access. Check the B2B database migration." }, { status: 503 });
    await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: status === "active" ? "institution_access_activated" : "institution_access_paused", schoolId, schoolName: school.name, details: { previousStatus: school.status, status, expiresAt: school.demo_only ? parsedExpiry?.toISOString() ?? null : expiresAt || school.subscription_ends_at || null } });
    return NextResponse.json({ ok: true, status, expiresAt: parsedExpiry?.toISOString() || null });
  }
  if (decision === "create_payment_link") {
    const schoolId = String(body.schoolId || "");
    if (!schoolId) return NextResponse.json({ error: "Choose an institution first." }, { status: 400 });
    const { data: school, error: readError } = await supabase.from("schools")
      .select("id,name,email,phone,plan_amount,payment_status,payment_link_id,payment_link_url")
      .eq("id", schoolId).maybeSingle();
    if (readError || !school) return NextResponse.json({ error: "Could not find this institution. Check that the B2B migrations have been applied." }, { status: 404 });
    if (school.payment_status !== "pending" || !Number.isSafeInteger(Number(school.plan_amount)) || Number(school.plan_amount) < 1) {
      return NextResponse.json({ error: "A pending payment and a confirmed plan price are required before creating a payment link." }, { status: 409 });
    }
    if (school.payment_link_url) return NextResponse.json({ ok: true, paymentLinkUrl: school.payment_link_url, paymentLinkId: school.payment_link_id, reused: true });
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return NextResponse.json({ error: "Razorpay keys are not configured for this deployment." }, { status: 503 });
    try {
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const link = await razorpay.paymentLink.create({
        amount: Number(school.plan_amount) * 100,
        currency: "INR",
        accept_partial: false,
        description: `Brainorax institution six-month plan · ${school.name}`,
        customer: { name: school.name, email: school.email || undefined, contact: school.phone || undefined },
        notify: { email: false, sms: false, whatsapp: false },
        reminder_enable: false,
        reference_id: `sch_${Date.now().toString(36)}_${String(school.id).replace(/[^a-zA-Z0-9_-]/g, "").slice(-12)}`,
        notes: { schoolId: String(school.id), planAmount: String(school.plan_amount), product: "brainorax_school_annual_plan" },
      });
      const { error: saveError } = await supabase.from("schools").update({ payment_link_id: link.id, payment_link_url: link.short_url }).eq("id", schoolId).eq("payment_status", "pending");
      if (saveError) return NextResponse.json({ error: "Razorpay created the link, but it could not be saved to this workspace. Copy it from the Razorpay dashboard and retry after checking the database migration." }, { status: 503 });
      await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: "institution_payment_link_created", schoolId, schoolName: school.name, details: { paymentLinkId: link.id, amount: Number(school.plan_amount), currency: "INR" } });
      return NextResponse.json({ ok: true, paymentLinkUrl: link.short_url, paymentLinkId: link.id });
    } catch (error) {
      console.error("School Razorpay payment link error:", error);
      return NextResponse.json({ error: "Razorpay could not create the school payment link. Check your Razorpay account configuration and retry." }, { status: 502 });
    }
  }
  if (decision === "activate_paid") {
    const schoolId = String(body.schoolId || "");
    const paymentReference = String(body.paymentReference || "").trim().slice(0, 120);
    if (!schoolId || paymentReference.length < 4) return NextResponse.json({ error: "Enter the institution and a payment reference of at least 4 characters." }, { status: 400 });
    const { data: school, error: schoolReadError } = await supabase.from("schools").select("id,email,name,tenant_slug,status,payment_status").eq("id", schoolId).maybeSingle();
    if (schoolReadError || !school) return NextResponse.json({ error: "Could not find this institution." }, { status: 404 });
    if (school.status !== "paused" || school.payment_status !== "pending") return NextResponse.json({ error: "This institution is not waiting for payment activation." }, { status: 409 });
    const initialPassword = randomBytes(12).toString("base64url");
    const passwordSecret = hashSecret(initialPassword);
    const startedDate = new Date();
    const started = startedDate.toISOString();
    const ends = schoolSubscriptionEnd(startedDate).toISOString();
    const { data: activated, error: updateError } = await supabase.from("schools").update({
      status: "active", payment_status: "paid", payment_reference: paymentReference,
      demo_only: false, demo_expires_at: null,
      password_hash: passwordSecret.hash, password_salt: passwordSecret.salt,
      subscription_started_at: started, subscription_ends_at: ends,
    }).eq("id", schoolId).eq("status", "paused").eq("payment_status", "pending").select("id").maybeSingle();
    if (updateError || !activated) return NextResponse.json({ error: "Activation failed. Refresh the institution list and retry." }, { status: 409 });
    await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: "legacy_manual_payment_activation", schoolId, schoolName: school.name, details: { paymentReference, verifiedByAdmin: true, subscriptionStartedAt: started, subscriptionEndsAt: ends } });
    return NextResponse.json({
      ok: true,
      status: "active",
      credentials: { loginUrl: "/school", email: school.email, initialPassword, tenantSlug: school.tenant_slug },
      notice: "Payment reference was recorded by the admin. Verify the receipt in Razorpay/bank before sharing these one-time credentials.",
    });
  }
  if (!requestId || !["approve", "reject"].includes(decision)) return NextResponse.json({ error: "Choose an application and a valid decision." }, { status: 400 });

  const { data: application, error: loadError } = await supabase.from("school_partner_requests").select("*").eq("id", requestId).eq("status", "pending").maybeSingle();
  if (loadError) return NextResponse.json({ error: "Could not read this application." }, { status: 503 });
  if (!application) return NextResponse.json({ error: "This application is no longer pending." }, { status: 409 });

  if (decision === "reject") {
    const { error } = await supabase.from("school_partner_requests").update({ status: "rejected", reviewed_at: iso() }).eq("id", requestId).eq("status", "pending");
    if (error) return NextResponse.json({ error: "Could not update the application status." }, { status: 503 });
    await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: "institution_application_rejected", details: { requestId, institutionName: application.institution_name, email: application.email } });
    return NextResponse.json({ ok: true, status: "rejected" });
  }

  const plan = getSchoolPlan(String(application.plan_code || ""));
  if (!plan) return NextResponse.json({ error: "The requested plan is invalid. Please review the application." }, { status: 400 });
  const customAmount = Number(body.customAmount);
  if (plan.code === "custom" && (!Number.isSafeInteger(customAmount) || customAmount < 1 || customAmount > 100000000)) {
    return NextResponse.json({ error: "Enter the agreed custom six-month price before approving this request." }, { status: 400 });
  }
  const planAmount = plan.amount ?? customAmount;

  const baseSlug = String(application.institution_name).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const tenantSlug = `${baseSlug}-${randomBytes(3).toString("hex")}`;
  const schoolId = id();
  const { error: schoolError } = await supabase.from("schools").insert({
    id: schoolId,
    name: application.institution_name,
    principal_name: application.contact_name,
    phone: application.phone,
    email: application.email,
    password: null,
    password_hash: null,
    password_salt: null,
    institution_type: application.institution_type,
    enabled_categories: application.requested_categories,
    seat_limit: application.expected_students,
    status: "paused",
    tenant_slug: tenantSlug,
    plan_code: plan.code,
    plan_amount: planAmount,
    payment_status: "pending",
    created_at: iso(),
  });
  if (schoolError) return NextResponse.json({ error: "Could not activate this institution. Check the Supabase migration and whether it already exists." }, { status: 503 });

  const { error: updateError } = await supabase.from("school_partner_requests").update({ status: "approved", reviewed_at: iso(), created_school_id: schoolId }).eq("id", requestId).eq("status", "pending");
  if (updateError) {
    await supabase.from("schools").delete().eq("id", schoolId);
    return NextResponse.json({ error: "Could not finish approval; no institution account was retained." }, { status: 503 });
  }
  await recordSchoolAdminAction({ actorUserId: user.id, actorEmail: user.email, action: "institution_application_approved_pending_payment", schoolId, schoolName: application.institution_name, details: { requestId, planCode: plan.code, planAmount, expectedStudents: application.expected_students } });
  return NextResponse.json({
    ok: true,
    status: "awaiting_payment",
    notice: `Institution approved for ${plan.name} (₹${planAmount.toLocaleString("en-IN")}/6 months). Workspace is paused until payment is verified. Collect payment using your Razorpay dashboard or invoice, then mark payment received below.`,
  });
}
