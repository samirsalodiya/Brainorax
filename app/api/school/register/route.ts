import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const categories = new Set(["Class 9–10", "Class 11–12", "After Graduate"]);

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const institutionName = String(body.institutionName || "").trim().slice(0, 140);
  const contactName = String(body.contactName || "").trim().slice(0, 100);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 180);
  const phone = String(body.phone || "").replace(/\D/g, "");
  const institutionType = String(body.institutionType || "");
  const requestedCategories = Array.isArray(body.categories)
    ? [...new Set(body.categories.map(String).filter((value: string) => categories.has(value)))]
    : [];
  const expectedStudents = Number(body.expectedStudents);
  const message = String(body.message || "").trim().slice(0, 1000);

  if (!institutionName || !contactName || !/^\S+@\S+\.\S+$/.test(email) || phone.length !== 10) {
    return NextResponse.json({ error: "Enter the institution, contact name, valid email and 10-digit phone number." }, { status: 400 });
  }
  if (!["school", "college", "university"].includes(institutionType)) {
    return NextResponse.json({ error: "Choose school, college or university." }, { status: 400 });
  }
  if (!requestedCategories.length || !Number.isInteger(expectedStudents) || expectedStudents < 1 || expectedStudents > 100000) {
    return NextResponse.json({ error: "Choose at least one assessment category and enter an expected student count." }, { status: 400 });
  }

  const { error } = await supabase.from("school_partner_requests").insert({
    institution_name: institutionName,
    contact_name: contactName,
    email,
    phone,
    institution_type: institutionType,
    requested_categories: requestedCategories,
    expected_students: expectedStudents,
    message: message || null,
  });
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "A pending request already exists for this email. Our team will review it." }, { status: 409 });
    console.error("School partner request failed:", error.message);
    return NextResponse.json({ error: "Could not submit your request. Please try again." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, message: "Request received. Brainorax will review the institution before enabling access." }, { status: 201 });
}
