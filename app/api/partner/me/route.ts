import { NextResponse } from "next/server";
import { getPartnerSession } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const partner = await getPartnerSession();
  if (!partner) return NextResponse.json({ error: "Partner login required." }, { status: 401 });

  // Fetch school stats
  const { data: schools } = await supabase
    .from("schools")
    .select("id,name,status,demo_only,demo_expires_at,partner_student_seats,subscription_ends_at,seat_limit,logo_url,email,phone,principal_name,plan_code")
    .eq("partner_id", partner.id);

  const now = Date.now();
  const activeSchools = (schools || []).filter(
    (s) => !s.demo_only && s.partner_student_seats && (!s.subscription_ends_at || new Date(s.subscription_ends_at).getTime() > now)
  );
  const demoSchools = (schools || []).filter(
    (s) => s.demo_only && s.demo_expires_at && new Date(s.demo_expires_at).getTime() > now
  );
  const usedSeats = activeSchools.reduce((sum, s) => sum + (s.partner_student_seats || 0), 0);

  return NextResponse.json({
    partner,
    stats: {
      totalSchools: (schools || []).length,
      activeSchools: activeSchools.length,
      demoSchools: demoSchools.length,
      usedSeats,
      availableSeats: Math.max(0, partner.seatsTotal - usedSeats),
    },
    schools: (schools || []).map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      phone: s.phone,
      principalName: s.principal_name,
      status: s.status,
      demoOnly: s.demo_only,
      demoExpiresAt: s.demo_expires_at,
      planCode: s.plan_code,
      partnerStudentSeats: s.partner_student_seats,
      subscriptionEndsAt: s.subscription_ends_at,
      seatLimit: s.seat_limit,
      logoUrl: s.logo_url,
    })),
  });
}
