import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const CATEGORY_ID = /^[a-z0-9_-]{1,80}$/i;
const ID = /^[a-z0-9_-]{1,120}$/i;
const TABLE = "user_career_roadmap_links";

function setupError() {
  return NextResponse.json({ error: "Saved roadmap links are not set up yet. Apply the 15-day roadmap link Supabase migration, then try again." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

function isMissingSetup(message: string) {
  return new RegExp(TABLE, "i").test(message) || /relation .* does not exist|schema cache/i.test(message);
}

async function cleanupExpiredRoadmapLinks() {
  // pg_cron performs the same cleanup hourly; this opportunistic pass keeps
  // expired links from lingering if a scheduled run is briefly delayed.
  await supabase.from(TABLE).delete().lte("expires_at", new Date().toISOString());
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in to view saved roadmaps." }, { status: 401 });
  const now = new Date().toISOString();
  const assessmentId = request.nextUrl.searchParams.get("assessmentId");
  const categoryId = request.nextUrl.searchParams.get("categoryId");
  if (assessmentId !== null || categoryId !== null) {
    if (!assessmentId || !ID.test(assessmentId) || !categoryId || !CATEGORY_ID.test(categoryId)) return NextResponse.json({ error: "Choose a valid saved roadmap." }, { status: 400 });
    const { data: saved, error } = await supabase.from(TABLE).select("category_name,expires_at").eq("user_id", user.id).eq("assessment_id", assessmentId).eq("category_id", categoryId).gt("expires_at", now).maybeSingle();
    if (error) return isMissingSetup(error.message) ? setupError() : NextResponse.json({ error: "Could not verify this saved roadmap." }, { status: 503 });
    if (!saved) return NextResponse.json({ error: "This saved roadmap has expired or was deleted. Generate it again from Career Guide." }, { status: 404 });
    return NextResponse.json({ valid: true, categoryName: saved.category_name, expiresAt: saved.expires_at }, { headers: { "Cache-Control": "private, no-store" } });
  }
  const { data, error } = await supabase.from(TABLE).select("assessment_id,category_id,category_name,saved_at,expires_at").eq("user_id", user.id).gt("expires_at", now).order("saved_at", { ascending: false });
  if (error) return isMissingSetup(error.message) ? setupError() : NextResponse.json({ error: "Could not load your saved roadmaps." }, { status: 503 });
  // Do not delay the list response on storage cleanup. The scheduled job and
  // click-time cleanup both enforce the same expiry boundary.
  void cleanupExpiredRoadmapLinks();
  const roadmaps = (data || []).map((item) => ({ userId: user.id, assessmentId: item.assessment_id, categoryId: item.category_id, categoryName: item.category_name, createdAt: item.saved_at, expiresAt: item.expires_at }));
  return NextResponse.json({ roadmaps }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in before saving a roadmap." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid roadmap request." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid roadmap request." }, { status: 400 });
  const input = body as Record<string, unknown>;
  if (typeof input.assessmentId !== "string" || !ID.test(input.assessmentId) || typeof input.categoryId !== "string" || !CATEGORY_ID.test(input.categoryId) || typeof input.categoryName !== "string" || !input.categoryName.trim() || input.categoryName.length > 160) {
    return NextResponse.json({ error: "Check the roadmap details and try again." }, { status: 400 });
  }
  const { data: assessment, error: assessmentError } = await supabase.from("assessments").select("id").eq("id", input.assessmentId).eq("user_id", user.id).eq("status", "completed").not("report", "is", null).maybeSingle();
  if (assessmentError) return NextResponse.json({ error: "Could not verify the assessment for this roadmap." }, { status: 503 });
  if (!assessment) return NextResponse.json({ error: "This completed assessment is not available for your account." }, { status: 404 });

  const savedAt = new Date();
  const expiresAt = new Date(savedAt.getTime() + 15 * 24 * 60 * 60 * 1000);
  const { error } = await supabase.from(TABLE).upsert({ user_id: user.id, assessment_id: input.assessmentId, category_id: input.categoryId, category_name: input.categoryName.trim(), saved_at: savedAt.toISOString(), expires_at: expiresAt.toISOString() }, { onConflict: "user_id,assessment_id,category_id" });
  if (error) return isMissingSetup(error.message) ? setupError() : NextResponse.json({ error: "Could not save this roadmap link to your account." }, { status: 503 });
  return NextResponse.json({ saved: true, savedAt: savedAt.toISOString(), expiresAt: expiresAt.toISOString() }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in to delete a saved roadmap." }, { status: 401 });
  const assessmentId = request.nextUrl.searchParams.get("assessmentId") || "";
  const categoryId = request.nextUrl.searchParams.get("categoryId") || "";
  if (!ID.test(assessmentId) || !CATEGORY_ID.test(categoryId)) return NextResponse.json({ error: "Choose a valid saved roadmap." }, { status: 400 });
  const { error } = await supabase.from(TABLE).delete().eq("user_id", user.id).eq("assessment_id", assessmentId).eq("category_id", categoryId);
  if (error) return isMissingSetup(error.message) ? setupError() : NextResponse.json({ error: "Could not delete the saved roadmap link." }, { status: 503 });
  return NextResponse.json({ deleted: true }, { headers: { "Cache-Control": "no-store" } });
}
