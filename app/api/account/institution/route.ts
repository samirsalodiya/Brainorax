import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const user = await getSessionUser();
  if (!user?.schoolId || !["school", "teacher", "student"].includes(user.role)) {
    return NextResponse.json({ institution: null });
  }
  const { data, error } = await supabase
    .from("schools")
    .select("name,logo_url,tenant_slug,phone,email")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load institution branding." }, { status: 503 });
  return NextResponse.json({ institution: data ? { name: data.name, logoUrl: data.logo_url || null, slug: data.tenant_slug || null, phone: data.phone || null, email: data.email || null } : null });
}
