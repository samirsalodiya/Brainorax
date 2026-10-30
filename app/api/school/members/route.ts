import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import { generateReferralCode } from "@/lib/referral";
import { supabase } from "@/lib/supabase";
import { hashSecret } from "@/lib/secret-hash";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

export async function GET() {
  const user = await getSessionUser();
  if (!user || !["school", "teacher", "admin"].includes(user.role)) return NextResponse.json({ error: "School staff login required" }, { status: 401 });
  if (user.role !== "admin" && !user.schoolId) return NextResponse.json({ error: "Institution is not linked to this account." }, { status: 400 });
  const schoolId = user.schoolId;
  if (!schoolId) return NextResponse.json({ error: "Admin must select an institution to view its members." }, { status: 400 });
  const [{ data: members, error: membersError }, { data: roster, error: rosterError }] = await Promise.all([
    supabase.from("users").select("id,name,phone,class_grade,role,created_at").eq("school_id", schoolId).in("role", ["student", "teacher"]).order("created_at", { ascending: false }),
    supabase.from("school_students").select("user_id,top_career,mindset_score,aptitude_score").eq("school_id", schoolId),
  ]);
  const error = membersError || rosterError;
  if (error) return NextResponse.json({ error: "Could not load institution members." }, { status: 503 });
  const reports = new Map((roster || []).filter((row) => row.user_id).map((row) => [row.user_id, row]));
  return NextResponse.json({ members: (members || []).map((member) => ({
    id: member.id,
    name: member.name,
    phone: member.phone,
    category: member.class_grade,
    role: member.role,
    createdAt: member.created_at,
    assessment: reports.has(member.id) ? reports.get(member.id) : null,
  })) });
}

export async function POST(request: NextRequest) {
  const staff = await getSessionUser();
  if (!staff || !["school", "teacher"].includes(staff.role) || !staff.schoolId) return NextResponse.json({ error: "School staff login required" }, { status: 401 });
  const staffSchoolId = staff.schoolId;
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 100);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const category = String(body.category || "");
  const role = String(body.role || "");
  const pin = String(body.pin || "").trim();
  if (!name || phone.length !== 10 || !categories.has(category) || !["teacher", "student"].includes(role) || !/^\d{4}$/.test(pin)) {
    return NextResponse.json({ error: "Enter name, a 10-digit phone, an enabled category, account type and 4-digit PIN." }, { status: 400 });
  }
  if (role === "student" && body.dataUseConsent !== true) return NextResponse.json({ error: "Student data-use consent is required before creating an assessment account." }, { status: 400 });

  const { data: school, error: schoolError } = await supabase.from("schools").select("name,enabled_categories,status,seat_limit").eq("id", staffSchoolId).maybeSingle();
  if (schoolError || !school) return NextResponse.json({ error: "Could not verify the institution." }, { status: 503 });
  if (school.status !== "active") return NextResponse.json({ error: "This institution workspace is paused." }, { status: 403 });
  const enabledCategories = Array.isArray(school.enabled_categories) ? school.enabled_categories : [];
  if (!enabledCategories.includes(category)) return NextResponse.json({ error: "This category is not enabled for your institution." }, { status: 403 });

  try {
    const result = await withDb((db) => {
      if (db.users.some((existing) => existing.phone === phone)) return { error: "This phone number already has a Brainorax account. Ask the user or admin to resolve it before enrollment." };
      const existingStudents = db.schoolStudents.filter((student) => student.schoolId === staffSchoolId).length;
      if (role === "student" && school.seat_limit && existingStudents >= Number(school.seat_limit)) return { error: "This institution has reached its student seat limit. Contact Brainorax to increase capacity." };
      const pinSecret = hashSecret(pin);
      const newUser = {
        id: id(), name, phone, whatsapp: phone, classGrade: category, schoolName: school.name,
        role: role as "teacher" | "student", schoolId: staffSchoolId,
        dataUseConsent: role === "student", dataUseConsentAt: role === "student" ? iso() : undefined,
        dataUseConsentVersion: role === "student" ? "school-enrollment-v1" : undefined,
        referralCode: generateReferralCode(name, new Set(db.users.map((existing) => existing.referralCode).filter(Boolean))),
        walletBalance: 0, referralCount: 0, pendingReferrals: 0, pinHash: pinSecret.hash, pinSalt: pinSecret.salt, createdAt: iso(),
      };
      db.users.push(newUser);
      if (role === "student") db.schoolStudents.push({ id: id(), schoolId: staffSchoolId, name, classGrade: category, phone, userId: newUser.id });
      return { member: { id: newUser.id, name, phone, category, role } };
    });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ ok: true, member: result.member, signInUrl: "/login", nextStep: role === "student" ? "Student can sign in with this phone and PIN, then open Assessment to start the institution-enabled category." : "Teacher can sign in with this phone and PIN to open the institution dashboard." }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("users_phone_digits_unique_idx") || message.includes("users_phone_unique_idx")) return NextResponse.json({ error: "This phone number already has a Brainorax account." }, { status: 409 });
    console.error("Institution member creation failed:", error);
    return NextResponse.json({ error: "Could not create this account. Please retry." }, { status: 503 });
  }
}
