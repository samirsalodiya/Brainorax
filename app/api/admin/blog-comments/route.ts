import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function isAdmin() {
  return (await getSessionUser())?.role === "admin";
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin authentication required" }, { status: 403 });
  const { data, error } = await supabase.from("blog_comments").select("id,post_slug,user_id,display_name,body,status,created_at").order("created_at", { ascending: false }).limit(500);
  if (error) return NextResponse.json({ error: `Comments database is not ready: ${error.message}` }, { status: 503 });
  return NextResponse.json({ comments: data ?? [] });
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin authentication required" }, { status: 403 });
  const { id, action } = await request.json().catch(() => ({}));
  if (typeof id !== "string" || !["approve", "reject", "delete"].includes(action)) return NextResponse.json({ error: "Invalid moderation action" }, { status: 400 });
  if (action === "delete") {
    const { error } = await supabase.from("blog_comments").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else {
    const { data, error } = await supabase.from("blog_comments").update({ status: action === "approve" ? "approved" : "rejected", moderated_at: new Date().toISOString() }).eq("id", id).select("post_slug").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    revalidatePath(`/blog/${data.post_slug}`);
  }
  return NextResponse.json({ ok: true });
}
