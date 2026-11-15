import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.schoolId || !["school", "teacher", "student"].includes(user.role)) {
    return NextResponse.json({ institution: null });
  }
  const { data, error } = await supabase
    .from("schools")
    .select("name,tenant_slug,phone,email,status,demo_only,demo_expires_at,payment_status,subscription_ends_at,partner_id")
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
  return NextResponse.json({ institution: { name: data.name, logoUrl: branding?.logo_url || null, slug: data.tenant_slug || null, showSchoolLogo: paidAccess && Boolean(branding?.logo_url), demoOnly: Boolean(data.demo_only), demoActive, planEnded, freeMode, partnerManaged, subscriptionEndsAt: data.subscription_ends_at || null, phone: data.phone || null, email: data.email || null } });
}
