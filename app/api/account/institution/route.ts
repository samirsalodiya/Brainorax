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
    .select("name,tenant_slug,phone,email")
    .eq("id", user.schoolId)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load institution branding." }, { status: 503 });
  if (!data) return NextResponse.json({ institution: null });
  // Keep institution context available on older databases where the optional
  // logo column has not been added yet.
  const { data: branding } = await supabase.from("schools").select("logo_url").eq("id", user.schoolId).maybeSingle();
  return NextResponse.json({ institution: { name: data.name, logoUrl: branding?.logo_url || null, slug: data.tenant_slug || null, phone: data.phone || null, email: data.email || null } });
}
