import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getPublicBlogPost } from "@/lib/blog-cms";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug")?.trim() || "";
  if (!slug || !(await getPublicBlogPost(slug))) return NextResponse.json({ error: "Article not found" }, { status: 404 });
  const [user, result] = await Promise.all([
    getSessionUser(),
    supabase.from("blog_comments").select("id,display_name,body,created_at").eq("post_slug", slug).eq("status", "approved").order("created_at", { ascending: false }).limit(100),
  ]);
  if (result.error) return NextResponse.json({ error: "Comments are temporarily unavailable" }, { status: 503 });
  return NextResponse.json({
    comments: (result.data ?? []).map((item) => ({ id: item.id, displayName: item.display_name, body: item.body, createdAt: item.created_at })),
    canComment: user?.role === "student",
  });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "student") return NextResponse.json({ error: "Sign in with a student account to comment" }, { status: 401 });
  const payload = await request.json().catch(() => ({}));
  const slug = typeof payload.slug === "string" ? payload.slug.trim() : "";
  const body = typeof payload.body === "string" ? payload.body.trim() : "";
  if (!slug || !(await getPublicBlogPost(slug))) return NextResponse.json({ error: "Article not found" }, { status: 404 });
  if (body.length < 3 || body.length > 1500) return NextResponse.json({ error: "Comment must be between 3 and 1,500 characters" }, { status: 400 });

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const recent = await supabase.from("blog_comments").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
  if (recent.error) return NextResponse.json({ error: "Comments are temporarily unavailable" }, { status: 503 });
  if ((recent.count ?? 0) >= 5) return NextResponse.json({ error: "Please wait before submitting more comments" }, { status: 429 });

  const { error } = await supabase.from("blog_comments").insert({ post_slug: slug, user_id: user.id, display_name: "Student", body, status: "pending" });
  if (error) return NextResponse.json({ error: "Could not submit your comment" }, { status: 500 });
  return NextResponse.json({ ok: true, message: "Your comment was sent for review." }, { status: 201 });
}
