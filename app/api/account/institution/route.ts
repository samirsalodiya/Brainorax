import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";
import { getPartnerSchoolInheritance } from "@/lib/partner-school-inheritance";

async function isHttpsReady(domain: string | null | undefined): Promise<boolean> {
  if (!domain) return false;
  try {
    await fetch(`https://${domain}/`, {
      method: "HEAD",
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return true;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user?.schoolId || !["school", "teacher", "student"].includes(user.role)) {
    return NextResponse.json({ institution: null });
  }
  if (user.role === "student" && new URL(request.url).searchParams.get("approvalStatus") === "1") {
    const { data: studentEnrollment, error } = await supabase.from("school_student_enrollments")
      .select("status")
      .eq("school_id", user.schoolId)
      .eq("student_user_id", user.id)
      .maybeSingle();
    if (error) return NextResponse.json({ error: "Could not refresh student approval." }, { status: 503 });
    return NextResponse.json({ pendingApproval: studentEnrollment?.status === "pending" });
  }
  const { data, error } = await supabase
    .from("schools")
    .select("name,tenant_slug,phone,email,status,demo_only,demo_expires_at,payment_status,subscription_ends_at,partner_id,custom_domain,domain_verified")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load institution branding." }, { status: 503 });
  if (!data) return NextResponse.json({ institution: null });
  const planEnd = data.subscription_ends_at ? Date.parse(data.subscription_ends_at) : null;
  const graceEnd = schoolPlanGraceEndsAt(data.subscription_ends_at);
  const planEnded = !data.demo_only && ["paid", "complimentary"].includes(data.payment_status) && planEnd !== null && planEnd <= Date.now();
  const freeMode = Boolean(planEnded && graceEnd !== null && graceEnd <= Date.now());
  const paidAccess = data.status === "active" && !data.demo_only && ["paid", "complimentary"].includes(data.payment_status)
    && (!data.subscription_ends_at || (graceEnd !== null && graceEnd > Date.now()));
  // Institution logo is optional and is shown only for active paid plans.
  const { data: branding } = paidAccess
    ? await supabase.from("schools").select("logo_url").eq("id", user.schoolId).maybeSingle()
    : { data: null };
  const demoActive = data.demo_only && data.status === "active" && Boolean(data.demo_expires_at && new Date(data.demo_expires_at).getTime() > Date.now());
  // partnerManaged = school is under a partner → hide Brainorax footer & branding on school-facing pages
  const partnerManaged = Boolean(data.partner_id);
  const inherited = data.partner_id ? await getPartnerSchoolInheritance(user.schoolId) : null;
  const verifiedDomain = data.domain_verified && data.custom_domain
    ? data.custom_domain
    : inherited?.domainVerified ? inherited.customDomain : null;
  // Do not advertise a custom URL until its certificate is ready. DNS verification
  // alone is not enough for student browsers or invite links to use it safely.
  const customDomain = await isHttpsReady(verifiedDomain) ? verifiedDomain : null;
  const { data: studentEnrollment } = user.role === "student"
    ? await supabase.from("school_student_enrollments").select("status,assigned_teacher_id,class_section").eq("school_id", user.schoolId).eq("student_user_id", user.id).maybeSingle()
    : { data: null };
  const { data: assignedTeacher } = studentEnrollment?.assigned_teacher_id
    ? await supabase.from("users").select("name").eq("id", studentEnrollment.assigned_teacher_id).eq("school_id", user.schoolId).eq("role", "teacher").maybeSingle()
    : { data: null };
  return NextResponse.json({ institution: {
    name: paidAccess ? data.name : "Brainorax",
    schoolName: data.name,
    logoUrl: paidAccess ? branding?.logo_url || null : "/brainorax-network-icon.webp",
    classGrade: user.classGrade || null,
    classSection: studentEnrollment?.class_section || null,
    assignedTeacherName: assignedTeacher?.name || null,
    schoolStudent: user.role === "student",
    pendingApproval: studentEnrollment?.status === "pending",
    slug: data.tenant_slug || null,
    customDomain,
    showSchoolLogo: paidAccess && Boolean(branding?.logo_url),
    whiteLabelEnabled: paidAccess,
    demoOnly: Boolean(data.demo_only), demoActive, planEnded, freeMode, partnerManaged,
    subscriptionEndsAt: data.subscription_ends_at || null, phone: data.phone || null, email: data.email || null,
  } });
}
