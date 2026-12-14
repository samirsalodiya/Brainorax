"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/auth-client";
import type { BlogEditorPost, BlogStatus } from "@/lib/blog-cms";

type CommentRow = { id: string; post_slug: string; user_id: string; display_name: string; body: string; status: "pending" | "approved" | "rejected"; created_at: string };
type FormState = Omit<BlogEditorPost, "id" | "updatedAt"> & { id?: string };
const blankForm: FormState = { slug: "", title: "", excerpt: "", metaTitle: "", metaDescription: "", coverImage: "", coverAlt: "", bodyMarkdown: "", category: "Stream Selection", authorName: "Brainorax Editorial Team", status: "draft", scheduledAt: "", isLegacy: false, createdAt: new Date().toISOString() };

const inputClass = "mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-500";
const buttonClass = "rounded-xl px-4 py-2 text-xs font-extrabold transition disabled:opacity-50";

function toLocalDateTime(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function AdminBlogManager() {
  const [view, setView] = useState<"posts" | "comments">("posts");
  const [posts, setPosts] = useState<BlogEditorPost[]>([]);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [form, setForm] = useState<FormState>(blankForm);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  async function loadPosts() {
    setLoading(true);
    try {
      const result = await api<{ posts: BlogEditorPost[] }>("/api/admin/blog");
      setPosts(result.posts);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load blog posts.");
    } finally { setLoading(false); }
  }

  async function loadComments() {
    setLoading(true);
    try {
      const result = await api<{ comments: CommentRow[] }>("/api/admin/blog-comments");
      setComments(result.comments);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load comments.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void loadPosts(); }, []);

  function startNew() {
    setSelectedSlug("");
    setForm({ ...blankForm });
    setNotice("New post draft. Fill in the required details, then choose Save, Schedule, or Publish.");
  }

  function editPost(post: BlogEditorPost) {
    setSelectedSlug(post.slug);
    setForm({ ...post, scheduledAt: toLocalDateTime(post.scheduledAt) });
    setNotice("");
  }

  async function savePost(status: BlogStatus) {
    setBusy(true);
    setNotice("");
    try {
      const selectedTime = form.scheduledAt ? new Date(form.scheduledAt) : null;
      const result = await api<{ ok: boolean; slug: string }>("/api/admin/blog", {
        method: "POST",
        body: JSON.stringify({ ...form, status, scheduledAt: selectedTime && !Number.isNaN(selectedTime.getTime()) ? selectedTime.toISOString() : "" }),
      });
      setSelectedSlug(result.slug);
      setForm((current) => ({ ...current, status }));
      setNotice(status === "published" ? "Blog is published and visible on the public blog." : status === "scheduled" ? "Blog is scheduled. It will appear publicly at the selected time." : "Draft saved. It is not visible on the public blog.");
      await loadPosts();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save this blog.");
    } finally { setBusy(false); }
  }

  async function deletePost(post: BlogEditorPost) {
    if (!window.confirm(`Delete “${post.title}”? It will be removed from the public blog.`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/blog?slug=${encodeURIComponent(post.slug)}`, { method: "DELETE" });
      if (selectedSlug === post.slug) startNew();
      setNotice("Blog deleted from the public site.");
      await loadPosts();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not delete this blog.");
    } finally { setBusy(false); }
  }

  async function moderateComment(id: string, action: "approve" | "reject" | "delete") {
    if (action === "delete" && !window.confirm("Permanently delete this comment?")) return;
    setBusy(true);
    try {
      await api("/api/admin/blog-comments", { method: "POST", body: JSON.stringify({ id, action }) });
      await loadComments();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not moderate this comment.");
    } finally { setBusy(false); }
  }

  const shownPosts = posts.filter((post) => statusFilter === "all" || post.status === statusFilter);

  return (
    <section className="space-y-5 rounded-2xl border border-slate-800 bg-[#0d1322] p-5 text-slate-100 shadow-xl md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div><span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-cyan-300">Blog publishing</span><h2 className="mt-3 text-xl font-black">Blog Manager & Comments</h2><p className="mt-1 text-xs text-slate-400">Save drafts, schedule posts, publish immediately, and moderate comments.</p></div>
        <button onClick={view === "posts" ? startNew : loadComments} className={`${buttonClass} bg-indigo-600 text-white hover:bg-indigo-500`}>{view === "posts" ? "+ New Blog" : "↻ Refresh comments"}</button>
      </div>

      <div className="flex gap-2 border-b border-slate-800 pb-3">
        <button onClick={() => { setView("posts"); void loadPosts(); }} className={`${buttonClass} ${view === "posts" ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"}`}>Posts ({posts.length})</button>
        <button onClick={() => { setView("comments"); void loadComments(); }} className={`${buttonClass} ${view === "comments" ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800"}`}>Comments ({comments.filter((item) => item.status === "pending").length} pending)</button>
      </div>

      {notice && <p role="status" className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-sm text-indigo-200">{notice}</p>}

      {view === "posts" ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.4fr)]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-black">All blog posts</h3><select aria-label="Filter posts by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs"><option value="all">All statuses</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="published">Published</option></select></div>
            {loading ? <p className="py-8 text-center text-xs text-slate-500">Loading posts…</p> : shownPosts.map((post) => <button key={post.slug} onClick={() => editPost(post)} className={`w-full rounded-xl border p-3 text-left ${selectedSlug === post.slug ? "border-cyan-500 bg-cyan-950/30" : "border-slate-800 bg-slate-950/50 hover:border-slate-600"}`}><span className="flex items-start gap-3">{post.coverImage ? <Image src={post.coverImage} alt="" width={64} height={48} unoptimized className="h-12 w-16 rounded-lg object-cover" /> : <span className="flex h-12 w-16 items-center justify-center rounded-lg bg-slate-800">📝</span>}<span className="min-w-0 flex-1"><strong className="block truncate text-xs">{post.title || "Untitled draft"}</strong><span className="mt-1 block text-[10px] text-slate-500">/{post.slug || "new-post"}</span><span className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${post.status === "published" ? "bg-emerald-900/50 text-emerald-300" : post.status === "scheduled" ? "bg-amber-900/50 text-amber-300" : "bg-slate-800 text-slate-400"}`}>{post.status}{post.status === "scheduled" && post.scheduledAt ? ` · ${new Date(post.scheduledAt).toLocaleString()}` : ""}</span></span></span></button>)}
            {!loading && !shownPosts.length && <p className="py-6 text-center text-xs text-slate-500">No posts in this status.</p>}
          </div>

          <form onSubmit={(event) => { event.preventDefault(); void savePost(form.status); }} className="space-y-4 rounded-2xl border border-slate-800 bg-[#090d18] p-4 md:p-5">
            <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-black">{selectedSlug ? "Edit blog post" : "Create blog post"}</h3>{form.isLegacy && <span className="rounded-full bg-amber-900/40 px-2 py-1 text-[9px] font-bold text-amber-300">Legacy article</span>}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">Blog title *<input required maxLength={180} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={inputClass} /></label>
              <label className="text-xs font-bold text-slate-400">URL slug *<input required readOnly={Boolean(selectedSlug)} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/--+/g, "-") })} className={`${inputClass} read-only:opacity-60`} /></label>
              <label className="text-xs font-bold text-slate-400">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as BlogEditorPost["category"] })} className={inputClass}><option>Stream Selection</option><option>Future Careers</option><option>Entrance Exams</option><option>Parent Guidance</option><option>NEP 2020</option></select></label>
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">Short description<textarea rows={2} maxLength={700} value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} className={inputClass} /></label>
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">Header image path<input placeholder="/images/blog/blog2/header.webp" value={form.coverImage} onChange={(event) => setForm({ ...form, coverImage: event.target.value })} className={inputClass} /><span className="mt-1 block text-[10px] font-normal text-slate-500">Add images under public/images/blog/blog2/ and enter the public path.</span></label>
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">Image alt text<input maxLength={250} value={form.coverAlt} onChange={(event) => setForm({ ...form, coverAlt: event.target.value })} className={inputClass} /></label>
              <label className="text-xs font-bold text-slate-400">Meta title<input maxLength={180} value={form.metaTitle} onChange={(event) => setForm({ ...form, metaTitle: event.target.value })} className={inputClass} /></label>
              <label className="text-xs font-bold text-slate-400">Publication status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as BlogStatus })} className={inputClass}><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="published">Published</option></select></label>
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">Meta description<input maxLength={320} value={form.metaDescription} onChange={(event) => setForm({ ...form, metaDescription: event.target.value })} className={inputClass} /></label>
              {(form.status === "scheduled" || view === "posts") && <label className="text-xs font-bold text-slate-400 sm:col-span-2">Schedule date and time (your local time)<input type="datetime-local" value={form.scheduledAt} onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} className={inputClass} /></label>}
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">Article content (Markdown)<textarea required rows={16} value={form.bodyMarkdown} onChange={(event) => setForm({ ...form, bodyMarkdown: event.target.value })} className={`${inputClass} font-mono text-[11px] leading-5`} placeholder={'## Article heading\n\nWrite article paragraphs here…'} /><span className="mt-1 block text-[10px] font-normal text-slate-500">Headings: ## / ### · lists: - item · links: [text](https://…) · images: ![alt](/images/blog/blog2/image.webp)</span></label>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-4">
              <button type="button" disabled={busy} onClick={() => void savePost("draft")} className={`${buttonClass} bg-slate-700 text-white hover:bg-slate-600`}>{busy ? "Saving…" : "Save Draft"}</button>
              <button type="button" disabled={busy} onClick={() => void savePost("scheduled")} className={`${buttonClass} bg-amber-500 text-slate-950 hover:bg-amber-400`}>Schedule</button>
              <button type="button" disabled={busy} onClick={() => void savePost("published")} className={`${buttonClass} bg-emerald-600 text-white hover:bg-emerald-500`}>Publish Now</button>
              <button type="button" disabled={busy || !selectedSlug} onClick={() => { const post = posts.find((item) => item.slug === selectedSlug); if (post) void deletePost(post); }} className={`${buttonClass} ml-auto bg-rose-950 text-rose-300 hover:bg-rose-900`}>Delete</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          {loading ? <p className="py-8 text-center text-xs text-slate-500">Loading comments…</p> : comments.map((comment) => <article key={comment.id} className="rounded-xl border border-slate-800 bg-[#090d18] p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold text-cyan-300">{comment.display_name} · <a className="underline" href={`/blog/${comment.post_slug}`} target="_blank" rel="noreferrer">{comment.post_slug}</a></p><p className="mt-1 text-[10px] text-slate-500">{new Date(comment.created_at).toLocaleString()} · account {comment.user_id.slice(0, 8)}</p></div><span className={`rounded-md px-2 py-1 text-[9px] font-bold uppercase ${comment.status === "pending" ? "bg-amber-900/50 text-amber-300" : comment.status === "approved" ? "bg-emerald-900/50 text-emerald-300" : "bg-slate-800 text-slate-400"}`}>{comment.status}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6">{comment.body}</p><div className="mt-3 flex flex-wrap gap-2">{comment.status !== "approved" && <button disabled={busy} onClick={() => void moderateComment(comment.id, "approve")} className={`${buttonClass} bg-emerald-700 text-white`}>Approve</button>}{comment.status !== "rejected" && <button disabled={busy} onClick={() => void moderateComment(comment.id, "reject")} className={`${buttonClass} bg-slate-700 text-white`}>Reject</button>}<button disabled={busy} onClick={() => void moderateComment(comment.id, "delete")} className={`${buttonClass} bg-rose-950 text-rose-300`}>Delete</button></div></article>)}
          {!loading && !comments.length && <p className="py-8 text-center text-xs text-slate-500">No comments have been submitted yet.</p>}
        </div>
      )}
    </section>
  );
}
