"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/auth-client";

type PublicComment = { id: string; displayName: string; body: string; createdAt: string };

export function BlogComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [canComment, setCanComment] = useState(false);
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const result = await api<{ comments: PublicComment[]; canComment: boolean }>(`/api/blog/comments?slug=${encodeURIComponent(slug)}`);
      setComments(result.comments);
      setCanComment(result.canComment);
    } catch {
      setMessage("Comments are temporarily unavailable.");
    }
  }

  useEffect(() => { void refresh(); }, [slug]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ message: string }>("/api/blog/comments", { method: "POST", body: JSON.stringify({ slug, body }) });
      setBody("");
      setMessage(result.message);
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not submit your comment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5 border-t border-slate-200 pt-8 dark:border-slate-800" aria-labelledby="blog-comments-title">
      <div>
        <h2 id="blog-comments-title" className="text-xl font-black text-slate-900 dark:text-white">Comments</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Comments are reviewed by the Brainorax team before appearing publicly. Public names are shown as “Student”. Please do not include phone numbers, school details, or other private information.</p>
      </div>
      {canComment ? (
        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
          <label htmlFor="blog-comment" className="block text-sm font-bold">Add a comment</label>
          <textarea id="blog-comment" value={body} onChange={(event) => setBody(event.target.value)} maxLength={1500} minLength={3} required rows={4} placeholder="Share a thoughtful question or comment…" className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
          <div className="flex items-center justify-between gap-3"><span className="text-xs text-slate-500">{body.length}/1500</span><button disabled={busy} className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Sending…" : "Submit for review"}</button></div>
        </form>
      ) : (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-sm dark:border-indigo-900 dark:bg-indigo-950/30">
          <p className="font-semibold">Sign in or create an account to comment.</p>
          <div className="mt-3 flex gap-2"><Link className="rounded-full bg-indigo-600 px-4 py-2 font-bold text-white" href={`/login?next=${encodeURIComponent(`/blog/${slug}`)}`}>Login</Link><Link className="rounded-full border border-indigo-300 px-4 py-2 font-bold" href={`/signup?next=${encodeURIComponent(`/blog/${slug}`)}`}>Register</Link></div>
        </div>
      )}
      {message && <p role="status" className="text-sm font-medium text-indigo-700 dark:text-cyan-300">{message}</p>}
      <div className="space-y-3">{comments.map((comment) => <article key={comment.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="mb-2 flex justify-between gap-3 text-xs text-slate-500"><strong className="text-slate-800 dark:text-slate-200">{comment.displayName}</strong><time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleDateString()}</time></div><p className="whitespace-pre-wrap text-sm leading-6">{comment.body}</p></article>)}{!comments.length && <p className="text-sm text-slate-500">No approved comments yet.</p>}</div>
    </section>
  );
}
