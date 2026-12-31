import { NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  let partner;
  try { partner = await requirePartner(); } catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  const { id } = await params;
  const { data: school, error } = await supabase.from("schools")
    .select("id,name,email,phone,principal_name,institution_type,status,demo_only,demo_expires_at,plan_code,seat_limit,partner_student_seats,subscription_ends_at")
    .eq("id", id).eq("partner_id", partner.id).maybeSingle();
  if (error || !school) return NextResponse.json({ error: "School not found in this partner workspace." }, { status: 404 });

  const [{ data: users, error: usersError }, { data: roster, error: rosterError }, { data: requests, error: requestError }] = await Promise.all([
    supabase.from("users").select("id,name,email,phone,role,class_grade,created_at").eq("school_id", school.id).in("role", ["school", "teacher", "student"]).order("created_at", { ascending: true }),
    supabase.from("school_students").select("id,name,class_grade,phone,user_id").eq("school_id", school.id).order("name", { ascending: true }),
    supabase.from("partner_school_plan_requests").select("id,plan_code,seats,status,request_expires_at,created_at,activation_code_encrypted").eq("school_id", school.id).eq("partner_id", partner.id).in("status", ["requested", "funded", "checkout_pending"]).order("created_at", { ascending: false }).limit(1),
  ]);
  if (usersError || rosterError || requestError) return NextResponse.json({ error: "Could not load school roster details." }, { status: 503 });

  const accounts = users ?? [];
  const principal = accounts.find((account) => account.role === "school") ?? null;
  const teachers = accounts.filter((account) => account.role === "teacher");
  const students = accounts.filter((account) => account.role === "student");
  const rosterRows = roster ?? [];
  const userById = new Map(accounts.map((account) => [account.id, account]));
  const rosterStudents = rosterRows.map((student) => {
    const account = student.user_id ? userById.get(student.user_id) : null;
    return { id: account?.id ?? student.id, name: account?.name ?? student.name, email: account?.email ?? null, phone: account?.phone ?? student.phone, classGrade: student.class_grade ?? account?.class_grade ?? null };
  });
  const rosterStudentIds = new Set(rosterRows.map((student) => student.user_id).filter(Boolean));
  const linkedOnlyStudents = students.filter((student) => !rosterStudentIds.has(student.id)).map((student) => ({ id: student.id, name: student.name, email: student.email, phone: student.phone, classGrade: student.class_grade }));
  const request = requests?.[0] ?? null;
  let activationCode: string | null = null;
  if (request?.activation_code_encrypted && ["funded", "checkout_pending"].includes(request.status)) {
    try {
      const decrypted = decryptSchoolGatewaySecret(request.activation_code_encrypted);
      if (/^\d{12}$/.test(decrypted)) activationCode = decrypted;
    } catch { /* Do not expose malformed or undecryptable stored codes. */ }
  }
  return NextResponse.json({
    school: {
      id: school.id, name: school.name, email: school.email, phone: school.phone,
      principal: principal ? { name: principal.name, email: principal.email, phone: principal.phone } : { name: school.principal_name, email: school.email, phone: school.phone },
      institutionType: school.institution_type, status: school.status, demoOnly: school.demo_only,
      demoExpiresAt: school.demo_expires_at, planCode: school.plan_code, seatLimit: school.seat_limit,
      partnerStudentSeats: school.partner_student_seats, subscriptionEndsAt: school.subscription_ends_at,
      planRequest: request ? { id: request.id, planCode: request.plan_code, seats: request.seats, status: request.status, expiresAt: request.request_expires_at, activationCode } : null,
      teachers: teachers.map((teacher) => ({ id: teacher.id, name: teacher.name, email: teacher.email, phone: teacher.phone })),
      students: [...rosterStudents, ...linkedOnlyStudents],
      rosterCount: rosterRows.length + linkedOnlyStudents.length,
      linkedAccounts: accounts.length,
    },
  }, { headers: { "Cache-Control": "no-store" } });
}
