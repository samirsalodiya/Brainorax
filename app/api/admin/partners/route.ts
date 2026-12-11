import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const { data: partners, error } = await supabase
    .from("partners")
    .select("id,name,company,email,phone,city,state,pan,gst,expected_schools,status,plan_code,seats_total,max_schools,plan_started_at,plan_expires_at,demo_expires_at,custom_domain,domain_verified,created_at")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load partners." }, { status: 503 });

  // Add school counts
  const partnerIds = (partners || []).map((p) => p.id);
  let schoolCounts: Record<string, number> = {};
  if (partnerIds.length > 0) {
    const { data: schoolData } = await supabase.from("schools").select("partner_id").in("partner_id", partnerIds);
    schoolCounts = (schoolData || []).reduce((acc: Record<string, number>, s) => {
      if (s.partner_id) acc[s.partner_id] = (acc[s.partner_id] || 0) + 1;
      return acc;
    }, {});
  }

  return NextResponse.json({
    partners: (partners || []).map((p) => ({ ...p, schoolCount: schoolCounts[p.id] || 0 })),
  });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const { partnerId, action } = body as { partnerId: string; action: "activate" | "block" | "grant_plan"; planCode?: string; seats?: number; maxSchools?: number };

  if (!partnerId || !action) return NextResponse.json({ error: "partnerId and action are required." }, { status: 400 });

  if (action === "activate") {
    const { error } = await supabase.from("partners").update({ status: "active" }).eq("id", partnerId);
    if (error) return NextResponse.json({ error: "Could not activate partner." }, { status: 503 });
    return NextResponse.json({ ok: true });
  }

  if (action === "block") {
    const { error } = await supabase.from("partners").update({ status: "blocked" }).eq("id", partnerId);
    if (error) return NextResponse.json({ error: "Could not block partner." }, { status: 503 });
    return NextResponse.json({ ok: true });
  }

  if (action === "grant_plan") {
    const planCode = String(body.planCode || "");
    const seats = Number(body.seats) || 0;
    const maxSchools = Number(body.maxSchools) || 0;
    if (planCode === "commission_30" || planCode === "commission_50") {
      const start = new Date();
      const expiry = new Date(start);
      const day = expiry.getDate();
      expiry.setDate(1);
      expiry.setMonth(expiry.getMonth() + 1);
      const lastDay = new Date(expiry.getFullYear(), expiry.getMonth() + 1, 0).getDate();
      expiry.setDate(Math.min(day, lastDay));
      const { error } = await supabase.from("partners").update({ plan_code: planCode, seats_total: 2147483647, max_schools: 2147483647, plan_started_at: start.toISOString(), plan_expires_at: expiry.toISOString(), status: "active" }).eq("id", partnerId);
      if (error) return NextResponse.json({ error: "Could not grant the monthly commission plan." }, { status: 503 });
      return NextResponse.json({ ok: true });
    }
    if (!["starter", "growth", "pro"].includes(planCode) || seats <= 0 || maxSchools <= 0) {
      return NextResponse.json({ error: "Provide a valid plan code, seats, and max schools." }, { status: 400 });
    }
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase.from("partners").update({
      plan_code: planCode,
      seats_total: seats,
      max_schools: maxSchools,
      plan_started_at: new Date().toISOString(),
      plan_expires_at: expiresAt,
      status: "active",
    }).eq("id", partnerId);
    if (error) return NextResponse.json({ error: "Could not grant plan." }, { status: 503 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
