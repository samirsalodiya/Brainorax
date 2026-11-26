import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) {
    return NextResponse.json({ error: "Only the institution principal can view its saved logo." }, { status: 403 });
  }
  const { data: school, error } = await supabase.from("schools").select("logo_url").eq("id", user.schoolId).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not load the saved school logo." }, { status: 503 });
  return NextResponse.json({ logoUrl: school?.logo_url || null });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "school" || !user.schoolId) {
    return NextResponse.json({ error: "Only the institution principal can update its logo." }, { status: 403 });
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("logo");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a WebP logo file." }, { status: 400 });
  if (file.type !== "image/webp" || file.size < 16 || file.size > MAX_LOGO_BYTES) {
    return NextResponse.json({ error: "Logo must be a WebP image no larger than 2 MB." }, { status: 400 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isWebp = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!isWebp) return NextResponse.json({ error: "The selected file is not a valid WebP image." }, { status: 400 });

  const { data: school, error: schoolError } = await supabase.from("schools").select("id,tenant_slug,demo_only,status,payment_status,subscription_ends_at").eq("id", user.schoolId).maybeSingle();
  if (schoolError || !school) return NextResponse.json({ error: "Could not find this institution. Apply the school branding migration and retry." }, { status: 503 });
  if (school.demo_only) return NextResponse.json({ error: "Logo changes are available after the 48-hour trial ends and a paid plan or complimentary pass activates the institution." }, { status: 403 });
  if (school.status !== "active") return NextResponse.json({ error: "This institution workspace is not active." }, { status: 403 });
  const graceEnd = schoolPlanGraceEndsAt(school.subscription_ends_at);
  if (!["paid", "complimentary"].includes(school.payment_status) || (school.subscription_ends_at && (!graceEnd || graceEnd <= Date.now()))) return NextResponse.json({ error: "A current paid plan or complimentary pass is required to change school branding." }, { status: 403 });
  const objectPath = `${school.id}/logo.webp`;
  const { error: uploadError } = await supabase.storage.from("school-branding").upload(objectPath, bytes, { contentType: "image/webp", upsert: true, cacheControl: "3600" });
  if (uploadError) return NextResponse.json({ error: "Logo storage is not ready. Apply the school branding migration and retry." }, { status: 503 });
  const { data: publicData } = supabase.storage.from("school-branding").getPublicUrl(objectPath);
  const logoUrl = `${publicData.publicUrl}?v=${Date.now()}`;
  const { error: updateError } = await supabase.from("schools").update({ logo_url: logoUrl }).eq("id", school.id);
  if (updateError) return NextResponse.json({ error: "Logo uploaded but could not be linked to the institution. Apply the school branding migration and retry." }, { status: 503 });
  return NextResponse.json({ ok: true, logoUrl, slug: school.tenant_slug || null });
}
