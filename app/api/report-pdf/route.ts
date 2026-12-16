import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
const BUCKET = "assessment-report-pdfs";
function safeLang(value: string) { return /^[a-zA-Z-]{2,12}$/.test(value) ? value.toLowerCase() : "en"; }
async function ownedAssessment(userId: string, id: string) {
  return supabase.from("assessments").select("id,user_id,status,track,completed_at,created_at").eq("id", id).eq("user_id", userId).eq("status", "completed").maybeSingle();
}
export async function GET(request: NextRequest) {
  const user = await getSessionUser(); if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const assessmentId = request.nextUrl.searchParams.get("assessmentId") || ""; const lang = safeLang(request.nextUrl.searchParams.get("lang") || "en");
  if (!assessmentId) return NextResponse.json({ error: "Assessment is required." }, { status: 400 });
  const { data: assessment, error: assessmentError } = await ownedAssessment(user.id, assessmentId);
  if (assessmentError) return NextResponse.json({ error: "Could not verify assessment." }, { status: 503 });
  if (!assessment || ["parents", "jobseeker"].includes(assessment.track)) return NextResponse.json({ error: "Completed report not found." }, { status: 404 });
  const { data: record, error } = await supabase.from("assessment_report_pdfs").select("storage_path,filename").eq("assessment_id", assessmentId).eq("user_id", user.id).eq("language", lang).maybeSingle();
  if (error) return NextResponse.json({ error: "PDF storage is not configured. Apply the report PDF migration." }, { status: 503 });
  if (!record) return NextResponse.json({ exists: false });
  const { data: signed, error: signError } = await supabase.storage.from(BUCKET).createSignedUrl(record.storage_path, 60, { download: record.filename });
  if (signError || !signed?.signedUrl) return NextResponse.json({ error: "Could not create secure download link." }, { status: 503 });
  return NextResponse.json({ exists: true, url: signed.signedUrl }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: NextRequest) {
  const user = await getSessionUser(); if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const form = await request.formData().catch(() => null); if (!form) return NextResponse.json({ error: "Invalid PDF upload." }, { status: 400 });
  const assessmentId = String(form.get("assessmentId") || ""); const lang = safeLang(String(form.get("lang") || "en")); const file = form.get("file");
  if (!assessmentId || !(file instanceof File) || file.type !== "application/pdf" || file.size < 100 || file.size > 20 * 1024 * 1024) return NextResponse.json({ error: "A valid PDF up to 20 MB is required." }, { status: 400 });
  const { data: assessment, error: assessmentError } = await ownedAssessment(user.id, assessmentId);
  if (assessmentError) return NextResponse.json({ error: "Could not verify assessment." }, { status: 503 });
  if (!assessment || ["parents", "jobseeker"].includes(assessment.track)) return NextResponse.json({ error: "Completed report not found." }, { status: 404 });
  const { data: existing, error: existingError } = await supabase.from("assessment_report_pdfs").select("storage_path,filename").eq("assessment_id", assessmentId).eq("user_id", user.id).eq("language", lang).maybeSingle();
  if (existingError) return NextResponse.json({ error: "PDF storage is not configured. Apply the report PDF migration." }, { status: 503 });
  const filename = `Brainorax_Report_${assessmentId}_${lang}.pdf`; const path = `${user.id}/${assessmentId}/${lang}.pdf`;
  if (!existing) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: "application/pdf", upsert: true, cacheControl: "31536000" });
    if (uploadError) return NextResponse.json({ error: "Could not save report PDF." }, { status: 503 });
    const { error: insertError } = await supabase.from("assessment_report_pdfs").upsert({ user_id: user.id, assessment_id: assessmentId, language: lang, filename, storage_path: path }, { onConflict: "assessment_id,language" });
    if (insertError) return NextResponse.json({ error: "Could not record report PDF." }, { status: 503 });
  }
  const storagePath = existing?.storage_path || path; const downloadName = existing?.filename || filename;
  const { data: signed, error: signError } = await supabase.storage.from(BUCKET).createSignedUrl(storagePath, 60, { download: downloadName });
  if (signError || !signed?.signedUrl) return NextResponse.json({ error: "Could not create secure download link." }, { status: 503 });
  return NextResponse.json({ url: signed.signedUrl, reused: Boolean(existing) }, { headers: { "Cache-Control": "no-store" } });
}
