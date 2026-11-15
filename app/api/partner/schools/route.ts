import { NextRequest, NextResponse } from "next/server";
import { requirePartner, isPartnerPlanActive } from "@/lib/partner-session";
import { createPartnerDemoSchool, parsePartnerSchoolInput } from "@/lib/partner-school-create";
import { supabase } from "@/lib/supabase";

// GET  /api/partner/schools — list partner's schools
export async function GET() {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const { data: schools, error } = await supabase
    .from("schools")
    .select("id,name,email,phone,principal_name,status,demo_only,demo_expires_at,partner_student_seats,subscription_ends_at,seat_limit,logo_url,plan_code,enabled_categories,institution_type,created_at")
    .eq("partner_id", partner.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load schools." }, { status: 503 });
  return NextResponse.json({ schools: schools || [] });
}

// POST /api/partner/schools — create a 48-hour demo school under partner
export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  if (!isPartnerPlanActive(partner) && partner.planCode !== "demo") {
    return NextResponse.json({ error: "Your partner plan has expired. Please renew to create new schools." }, { status: 403 });
  }

  const input = parsePartnerSchoolInput(await request.json().catch(() => ({})));
  if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });

  const result = await createPartnerDemoSchool(partner, input);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, schoolId: result.schoolId, demoExpiresAt: result.expiresAt }, { status: 201 });
}
