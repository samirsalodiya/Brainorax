import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "user-career-roadmaps";
const MAX_PDF_BYTES = 8 * 1024 * 1024;
const CATEGORY_ID = /^[a-z0-9_-]{1,80}$/i;

function storageSetupError() {
  return NextResponse.json({ error: "Account PDF storage is not set up yet. Apply the user career roadmap PDF Supabase migration, then try again." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

function safeFilename(value: string) {
  const base = value.split(/[\\/]/).pop()?.replace(/[\r\n\u0000-\u001f\u007f"<>:|?*]/g, "_").trim() || "Career_Roadmap.pdf";
  return `${base.replace(/\.pdf$/i, "").slice(0, 160)}.pdf`;
}

function isMissingStorageSetup(message: string) {
  return /user_career_roadmap_pdfs|user-career-roadmaps|bucket not found|relation .* does not exist|schema cache/i.test(message);
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in to view your saved roadmaps." }, { status: 401 });

  const categoryId = request.nextUrl.searchParams.get("categoryId");
  if (categoryId !== null) {
    if (!CATEGORY_ID.test(categoryId)) return NextResponse.json({ error: "Choose a valid saved roadmap." }, { status: 400 });
    const { data: item, error } = await supabase.from("user_career_roadmap_pdfs").select("filename,storage_path").eq("user_id", user.id).eq("category_id", categoryId).maybeSingle();
    if (error) return isMissingStorageSetup(error.message) ? storageSetupError() : NextResponse.json({ error: "Could not find your saved PDF." }, { status: 503 });
    if (!item) return NextResponse.json({ error: "This roadmap is not saved to your account." }, { status: 404 });
    const { data: file, error: downloadError } = await supabase.storage.from(BUCKET).download(item.storage_path);
    if (downloadError || !file) return isMissingStorageSetup(downloadError?.message || "") ? storageSetupError() : NextResponse.json({ error: "The saved PDF could not be retrieved. Try generating it again." }, { status: 503 });
    return new NextResponse(file, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${safeFilename(item.filename)}"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  }

  const { data, error } = await supabase.from("user_career_roadmap_pdfs").select("category_id,category_name,filename,created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) return isMissingStorageSetup(error.message) ? storageSetupError() : NextResponse.json({ error: "Could not load your saved roadmaps." }, { status: 503 });
  const roadmaps = (data || []).map((item) => ({ userId: user.id, categoryId: item.category_id, categoryName: item.category_name, filename: item.filename, createdAt: item.created_at }));
  return NextResponse.json({ roadmaps }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in before saving a roadmap PDF." }, { status: 401 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Invalid PDF upload." }, { status: 400 }); }
  const categoryId = form.get("categoryId");
  const categoryName = form.get("categoryName");
  const filename = form.get("filename");
  const file = form.get("file");
  if (typeof categoryId !== "string" || !CATEGORY_ID.test(categoryId) || typeof categoryName !== "string" || !categoryName.trim() || categoryName.length > 160 || typeof filename !== "string" || typeof File === "undefined" || !(file instanceof File)) {
    return NextResponse.json({ error: "Check the roadmap details and PDF file." }, { status: 400 });
  }
  if (file.size < 100 || file.size > MAX_PDF_BYTES || (file.type && file.type !== "application/pdf")) return NextResponse.json({ error: "PDF must be a valid file under 8 MB." }, { status: 413 });
  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (new TextDecoder().decode(header) !== "%PDF-") return NextResponse.json({ error: "The uploaded file is not a valid PDF." }, { status: 400 });

  const cleanedFilename = safeFilename(filename);
  const storagePath = `${user.id}/${categoryId}.pdf`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, file, { contentType: "application/pdf", upsert: true, cacheControl: "31536000" });
  if (uploadError) return isMissingStorageSetup(uploadError.message) ? storageSetupError() : NextResponse.json({ error: "Could not store this PDF in your account." }, { status: 503 });

  const createdAt = new Date().toISOString();
  const { error: saveError } = await supabase.from("user_career_roadmap_pdfs").upsert({ user_id: user.id, category_id: categoryId, category_name: categoryName.trim(), filename: cleanedFilename, storage_path: storagePath, created_at: createdAt }, { onConflict: "user_id,category_id" });
  if (saveError) return isMissingStorageSetup(saveError.message) ? storageSetupError() : NextResponse.json({ error: "PDF uploaded but account details could not be saved. Please retry." }, { status: 503 });
  return NextResponse.json({ saved: true, createdAt }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in to delete a saved roadmap." }, { status: 401 });
  const categoryId = request.nextUrl.searchParams.get("categoryId") || "";
  if (!CATEGORY_ID.test(categoryId)) return NextResponse.json({ error: "Choose a valid saved roadmap." }, { status: 400 });

  const { data: item, error: lookupError } = await supabase.from("user_career_roadmap_pdfs").select("storage_path").eq("user_id", user.id).eq("category_id", categoryId).maybeSingle();
  if (lookupError) return isMissingStorageSetup(lookupError.message) ? storageSetupError() : NextResponse.json({ error: "Could not find this saved roadmap." }, { status: 503 });
  if (!item) return NextResponse.json({ deleted: true });
  const { error: storageError } = await supabase.storage.from(BUCKET).remove([item.storage_path]);
  if (storageError) return isMissingStorageSetup(storageError.message) ? storageSetupError() : NextResponse.json({ error: "Could not remove the saved PDF file." }, { status: 503 });
  const { error } = await supabase.from("user_career_roadmap_pdfs").delete().eq("user_id", user.id).eq("category_id", categoryId);
  if (error) return NextResponse.json({ error: "The PDF file was removed, but its saved item could not be cleared. Please refresh." }, { status: 503 });
  return NextResponse.json({ deleted: true }, { headers: { "Cache-Control": "no-store" } });
}
