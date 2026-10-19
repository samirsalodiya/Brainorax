import { BLOG_POSTS, type BlogPost } from "@/lib/blog";
import { supabase } from "@/lib/supabase";

export type BlogStatus = "draft" | "scheduled" | "published";

export type BlogCmsRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  meta_title: string;
  meta_description: string;
  cover_image: string;
  cover_alt: string;
  body_markdown: string;
  category: BlogPost["category"];
  author_name: string;
  status: BlogStatus;
  scheduled_at: string | null;
  published_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BlogEditorPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  coverImage: string;
  coverAlt: string;
  bodyMarkdown: string;
  category: BlogPost["category"];
  authorName: string;
  status: BlogStatus;
  scheduledAt: string;
  isLegacy: boolean;
  updatedAt: string;
  createdAt: string;
};

function legacyMarkdown(post: BlogPost) {
  const lines: string[] = [];
  for (const section of post.sections) {
    lines.push(`## ${section.heading}`, "", ...section.body, "");
    if (section.highlight) lines.push(`> ${section.highlight}`, "");
    for (const subsection of section.subsections ?? []) {
      lines.push(`### ${subsection.heading}`, "", ...subsection.body, "");
      if (subsection.image) lines.push(`![${subsection.image.alt}](${subsection.image.src})`, "");
    }
    if (section.image) lines.push(`![${section.image.alt}](${section.image.src})`, "");
    if (section.subpoints?.length) lines.push(...section.subpoints.map((point) => `- ${point}`), "");
    if (section.table) {
      lines.push(`| ${section.table.headers.join(" | ")} |`);
      lines.push(`| ${section.table.headers.map(() => "---").join(" | ")} |`);
      for (const row of section.table.rows) lines.push(`| ${row.join(" | ")} |`);
      lines.push("");
    }
  }
  if (post.sources?.length) {
    lines.push("## Sources and further reading", "");
    for (const source of post.sources) {
      lines.push(`- [${source.title}](${source.url})${source.note ? ` — ${source.note}` : ""}`);
    }
  }
  return lines.join("\n").trim();
}

function editorFromCms(row: BlogCmsRow, isLegacy: boolean): BlogEditorPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    metaTitle: row.meta_title,
    metaDescription: row.meta_description,
    coverImage: row.cover_image,
    coverAlt: row.cover_alt,
    bodyMarkdown: row.body_markdown,
    category: row.category,
    authorName: row.author_name,
    status: row.status === "scheduled" && row.scheduled_at && new Date(row.scheduled_at) <= new Date() ? "published" : row.status,
    scheduledAt: row.scheduled_at ? row.scheduled_at.slice(0, 16) : "",
    isLegacy,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

function editorFromLegacy(post: BlogPost): BlogEditorPost {
  return {
    id: `legacy:${post.slug}`,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    metaTitle: post.metaTitle || post.title,
    metaDescription: post.metaDescription || post.excerpt,
    coverImage: post.coverImage?.src || "",
    coverAlt: post.coverImage?.alt || "",
    bodyMarkdown: legacyMarkdown(post),
    category: post.category,
    authorName: post.author.name,
    status: "published",
    scheduledAt: "",
    isLegacy: true,
    updatedAt: post.date,
    createdAt: new Date(post.date).toISOString(),
  };
}

export async function getAdminBlogPosts(): Promise<BlogEditorPost[]> {
  const { data, error } = await supabase.from("blog_posts").select("*").order("updated_at", { ascending: false });
  if (error) throw new Error(`Blog database is not ready: ${error.message}`);
  const rows = (data ?? []) as BlogCmsRow[];
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  const staticPosts = BLOG_POSTS
    .filter((post) => !bySlug.get(post.slug)?.deleted_at)
    .map((post) => bySlug.has(post.slug) ? editorFromCms(bySlug.get(post.slug)!, true) : editorFromLegacy(post));
  const customPosts = rows
    .filter((row) => !row.deleted_at && !BLOG_POSTS.some((post) => post.slug === row.slug))
    .map((row) => editorFromCms(row, false));
  return [...staticPosts, ...customPosts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function cmsToBlogPost(row: BlogCmsRow): BlogPost {
  const publishedAt = row.published_at || row.scheduled_at || row.created_at;
  const date = new Date(publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    metaTitle: row.meta_title || row.title,
    metaDescription: row.meta_description || row.excerpt,
    category: row.category,
    readTime: `${Math.max(1, Math.ceil(row.body_markdown.trim().split(/\s+/).length / 200))} min read`,
    date,
    author: { name: row.author_name || "Brainorax Editorial Team", role: "Student and Parent Guides", avatar: "📚" },
    tags: [row.category, "Students", "Parents"],
    coverEmoji: "📚",
    coverImage: row.cover_image ? { src: row.cover_image, alt: row.cover_alt || row.title } : undefined,
    gradient: "from-indigo-600 via-purple-600 to-cyan-500",
    keyTakeaways: [],
    sections: [],
    bodyMarkdown: row.body_markdown,
    managed: true,
    status: row.status,
    scheduledAt: row.scheduled_at || undefined,
  };
}

export async function getPublicBlogPosts(): Promise<BlogPost[]> {
  const { data, error } = await supabase.from("blog_posts").select("*").is("deleted_at", null);
  if (error) {
    console.error("Blog CMS read failed; serving code-managed articles:", error.message);
    return BLOG_POSTS;
  }
  const rows = (data ?? []) as BlogCmsRow[];
  const now = Date.now();
  const hiddenLegacySlugs = new Set(rows.map((row) => row.slug));
  const legacy = BLOG_POSTS.filter((post) => !hiddenLegacySlugs.has(post.slug));
  const live = rows
    .filter((row) => row.status === "published" || (row.status === "scheduled" && row.scheduled_at && new Date(row.scheduled_at).getTime() <= now))
    .map(cmsToBlogPost);
  return [...legacy, ...live].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPublicBlogPost(slug: string): Promise<BlogPost | undefined> {
  const posts = await getPublicBlogPosts();
  return posts.find((post) => post.slug === slug);
}
