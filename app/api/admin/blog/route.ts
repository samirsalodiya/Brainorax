import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { BLOG_POSTS } from "@/lib/blog";
import type { BlogStatus } from "@/lib/blog-cms";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getSessionUser();
  return user?.role === "admin" ? user : null;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin authentication required" }, { status: 403 });
  const { getAdminBlogPosts } = await import("@/lib/blog-cms");
  try {
    return NextResponse.json({ posts: await getAdminBlogPosts() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load blogs" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin authentication required" }, { status: 403 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const content = typeof body.bodyMarkdown === "string" ? body.bodyMarkdown.trim() : "";
  const status = body.status as BlogStatus;
  const allowedCategories = ["Stream Selection", "Future Careers", "Entrance Exams", "Parent Guidance", "NEP 2020"];
  const category = typeof body.category === "string" && allowedCategories.includes(body.category) ? body.category : "Stream Selection";
  const scheduleInput = typeof body.scheduledAt === "string" ? body.scheduledAt : "";
  const scheduledAt = scheduleInput ? new Date(scheduleInput) : null;
  const image = typeof body.coverImage === "string" ? body.coverImage.trim() : "";
  const coverAlt = typeof body.coverAlt === "string" ? body.coverAlt.trim() : "";

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return NextResponse.json({ error: "Slug may contain lowercase letters, numbers and hyphens only" }, { status: 400 });
  if (!title || title.length > 180) return NextResponse.json({ error: "Enter a title of up to 180 characters" }, { status: 400 });
  if (!content) return NextResponse.json({ error: "Add article content before saving" }, { status: 400 });
  if (excerpt.length > 700 || content.length > 120000) return NextResponse.json({ error: "Excerpt or article content is too long" }, { status: 400 });
  if (!(["draft", "scheduled", "published"] as string[]).includes(status)) return NextResponse.json({ error: "Choose a valid publication status" }, { status: 400 });
  if (image && !/^\/images\/[a-zA-Z0-9_./-]+$/.test(image)) return NextResponse.json({ error: "Cover image must be a path under /images/" }, { status: 400 });
  if (status === "scheduled" && (!scheduledAt || Number.isNaN(scheduledAt.getTime()) || scheduledAt.getTime() <= Date.now())) {
    return NextResponse.json({ error: "Choose a future date and time to schedule this post" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const postRow = {
    slug,
    title,
    excerpt,
    meta_title: typeof body.metaTitle === "string" ? body.metaTitle.trim().slice(0, 180) : title,
    meta_description: typeof body.metaDescription === "string" ? body.metaDescription.trim().slice(0, 320) : excerpt,
    cover_image: image,
    cover_alt: coverAlt.slice(0, 250),
    body_markdown: content,
    category,
    author_name: "Brainorax Editorial Team",
    status,
    scheduled_at: status === "scheduled" ? scheduledAt!.toISOString() : null,
    published_at: status === "published" ? now : null,
    deleted_at: null,
    updated_at: now,
    created_at: typeof body.createdAt === "string" ? body.createdAt : now,
  };
  const { error } = await supabase.from("blog_posts").upsert(postRow, { onConflict: "slug" });
  if (error) return NextResponse.json({ error: `Could not save blog: ${error.message}` }, { status: 500 });
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  return NextResponse.json({ ok: true, slug, status, scheduledAt: postRow.scheduled_at });
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Admin authentication required" }, { status: 403 });
  const slug = request.nextUrl.searchParams.get("slug")?.trim().toLowerCase() || "";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return NextResponse.json({ error: "Invalid blog slug" }, { status: 400 });

  if (BLOG_POSTS.some((post) => post.slug === slug)) {
    const { data, error: findError } = await supabase.from("blog_posts").select("id").eq("slug", slug).maybeSingle();
    if (findError) return NextResponse.json({ error: findError.message }, { status: 500 });
    const tombstone = {
      slug,
      title: "Deleted post",
      excerpt: "",
      body_markdown: "",
      status: "draft",
      scheduled_at: null,
      published_at: null,
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const result = data?.id
      ? await supabase.from("blog_posts").update(tombstone).eq("slug", slug)
      : await supabase.from("blog_posts").upsert(tombstone, { onConflict: "slug" });
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
  } else {
    const { error } = await supabase.from("blog_posts").delete().eq("slug", slug);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  const { error: commentsError } = await supabase.from("blog_comments").delete().eq("post_slug", slug);
  if (commentsError) return NextResponse.json({ error: commentsError.message }, { status: 500 });
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  return NextResponse.json({ ok: true });
}
