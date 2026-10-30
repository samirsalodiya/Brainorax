import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { randomBytes } from "node:crypto";
import { hashSecret } from "@/lib/secret-hash";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const [{ data: requests, error: requestError }, data] = await Promise.all([
    supabase.from("school_partner_requests").select("*").order("created_at", { ascending: false }),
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
      name: school.name,
      principalName: school.principalName,
      email: school.email,
      phone: school.phone,
      createdAt: school.createdAt,
      institutionType: school.institutionType || "school",
      enabledCategories: school.enabledCategories || [],
      seatLimit: school.seatLimit ?? null,
      status: school.status || "active",
      tenantSlug: school.tenantSlug || "",
      teacherCount: db.users.filter((member) => member.schoolId === school.id && member.role === "teacher").length,
      studentCount: studentsBySchool.get(school.id) || 0,
      linkedStudentCount: linkedStudentsBySchool.get(school.id) || 0,
    }));

    return {
      schools,
      summary: {
        instituteCount: schools.length,
        rosteredStudents: db.schoolStudents.length,
        linkedStudents: db.schoolStudents.filter((student) => Boolean(student.userId)).length,
      },
    };
  })
  ]);
  if (requestError) return NextResponse.json({ error: "Could not load partner applications. Apply the school onboarding migration and retry." }, { status: 503 });

  return NextResponse.json({ ...data, requests: requests || [] });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const requestId = String(body.requestId || "");
  const decision = String(body.decision || "");
  if (!requestId || !["approve", "reject"].includes(decision)) return NextResponse.json({ error: "Choose an application and a valid decision." }, { status: 400 });

  const { data: application, error: loadError } = await supabase.from("school_partner_requests").select("*").eq("id", requestId).eq("status", "pending").maybeSingle();
  if (loadError) return NextResponse.json({ error: "Could not read this application." }, { status: 503 });
  if (!application) return NextResponse.json({ error: "This application is no longer pending." }, { status: 409 });

  if (decision === "reject") {
    const { error } = await supabase.from("school_partner_requests").update({ status: "rejected", reviewed_at: iso() }).eq("id", requestId).eq("status", "pending");
    if (error) return NextResponse.json({ error: "Could not update the application status." }, { status: 503 });
    return NextResponse.json({ ok: true, status: "rejected" });
  }

  const baseSlug = String(application.institution_name).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const tenantSlug = `${baseSlug}-${randomBytes(3).toString("hex")}`;
  const initialPassword = randomBytes(12).toString("base64url");
  const passwordSecret = hashSecret(initialPassword);
  const schoolId = id();
  const { error: schoolError } = await supabase.from("schools").insert({
    id: schoolId,
    name: application.institution_name,
    principal_name: application.contact_name,
    phone: application.phone,
    email: application.email,
    password: null,
    password_hash: passwordSecret.hash,
    password_salt: passwordSecret.salt,
    institution_type: application.institution_type,
    enabled_categories: application.requested_categories,
    seat_limit: application.expected_students,
    status: "active",
    tenant_slug: tenantSlug,
    created_at: iso(),
  });
  if (schoolError) return NextResponse.json({ error: "Could not activate this institution. Check the Supabase migration and whether it already exists." }, { status: 503 });

  const { error: updateError } = await supabase.from("school_partner_requests").update({ status: "approved", reviewed_at: iso(), created_school_id: schoolId }).eq("id", requestId).eq("status", "pending");
  if (updateError) {
    await supabase.from("schools").delete().eq("id", schoolId);
    return NextResponse.json({ error: "Could not finish approval; no institution account was retained." }, { status: 503 });
  }
  return NextResponse.json({
    ok: true,
    status: "approved",
    credentials: { loginUrl: "/school", email: application.email, initialPassword, tenantSlug },
    notice: "Copy these initial credentials now and share them securely. The school login currently uses the existing legacy password field; password hashing/migration must be completed before broad commercial rollout.",
  });
}
