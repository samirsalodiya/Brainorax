"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import type { BlogPost } from "@/lib/blog";

export default function BlogHubPage({ posts }: { posts: BlogPost[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    "all",
    "Stream Selection",
    "Future Careers",
    "Entrance Exams",
    "Parent Guidance",
    "NEP 2020",
  ];

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === "all" || post.category === selectedCategory;
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredPost = posts[0];

  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      {/* Hero Header */}
      <header className="mx-auto w-full max-w-6xl px-4 pt-10 pb-6 text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-500/20">
          <span>📚</span> Student & Parent Knowledge Hub
        </div>

        <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white">
          Career Guidance & Stream Insights
        </h1>

        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Practical guides for students and parents exploring subject choices, study options, and career pathways—with sources for important information.
        </p>

        {/* Search & Filter Controls */}
        <div className="pt-4 max-w-xl mx-auto flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            placeholder="Search articles, entrance exams, or careers…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-4 py-2.5 text-xs md:text-sm font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto py-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "glass text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400"
              }`}
            >
              {cat === "all" ? "All Articles" : cat}
            </button>
          ))}
        </div>
      </header>

      {/* Main Blog Content Grid */}
      <main className="mx-auto w-full max-w-6xl px-4 py-8 space-y-12 flex-1">
        {/* Featured Post Card (When no active search or filter) */}
        {selectedCategory === "all" && !searchQuery && featuredPost && (
          <section className="relative overflow-hidden rounded-[32px] glass p-6 md:p-10 border border-indigo-200/60 dark:border-indigo-900/40 shadow-xl hover:border-indigo-500/50 transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm">
                    ⭐ FEATURED GUIDE
                  </span>
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-500/20">
                    {featuredPost.category}
                  </span>
                  <span className="text-xs text-slate-400">· {featuredPost.readTime}</span>
                </div>

                <h2 className="text-2xl md:text-3xl font-black font-heading text-slate-900 dark:text-white leading-tight">
                  <Link href={`/blog/${featuredPost.slug}`} className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
                    {featuredPost.title}
                  </Link>
                </h2>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {featuredPost.excerpt}
                </p>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{featuredPost.author.avatar}</span>
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{featuredPost.author.name}</p>
                      <p className="text-[10px] text-slate-400">{featuredPost.author.role}</p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="btn-primary px-5 py-2 text-xs md:text-sm font-extrabold shadow-md flex items-center gap-1.5"
                  >
                    Read Full Guide →
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-4 flex items-center justify-center">
                <div className="relative w-full aspect-video lg:aspect-square rounded-3xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 shadow-lg overflow-hidden">
                  {featuredPost.coverImage ? (
                    <Image src={featuredPost.coverImage.src} alt={featuredPost.coverImage.alt} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center p-6 text-white text-center">
                      <span className="text-6xl mb-2">{featuredPost.coverEmoji}</span>
                      <p className="text-xs uppercase font-extrabold tracking-widest text-cyan-200">Career insight guide</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Regular Articles Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl md:text-2xl font-black font-heading text-slate-900 dark:text-white">
              Latest Articles & Analysis ({filteredPosts.length})
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">Student and parent guides</span>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="p-12 text-center glass rounded-3xl">
              <span className="text-4xl">🔍</span>
              <h4 className="mt-2 text-base font-bold text-slate-800 dark:text-slate-200">No articles matched your search</h4>
              <p className="text-xs text-slate-500 mt-1">Try searching for &quot;stream&quot;, &quot;PCM&quot;, or &quot;CUET&quot;.</p>
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="mt-4 btn-primary px-4 py-2 text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.map((post) => (
                <article
                  key={post.slug}
                  className="glass rounded-3xl p-6 flex flex-col justify-between hover:border-indigo-500/50 hover:shadow-xl transition-all border border-slate-200/80 dark:border-slate-800/80 group"
                >
                  <div className="space-y-3.5">
                    {/* Top Tag & Read Time */}
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {post.category}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        ⏱️ {post.readTime}
                      </span>
                    </div>

                    {/* Article Cover */}
                    <div className="relative h-36 rounded-2xl bg-gradient-to-tr from-slate-100 to-indigo-50 dark:from-slate-800 dark:to-indigo-950/60 overflow-hidden border border-slate-200/40 dark:border-slate-700/40 group-hover:scale-[1.02] transition-transform">
                      {post.coverImage ? (
                        <Image src={post.coverImage.src} alt={post.coverImage.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                      ) : (
                        <div className="h-full flex items-center justify-center text-4xl"><span>{post.coverEmoji}</span></div>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors leading-snug">
                      <Link href={`/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h3>

                    {/* Excerpt */}
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  {/* Footer Author & Link */}
                  <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-base shrink-0">{post.author.avatar}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px] truncate" title={post.author.name}>
                        {post.author.name}
                      </span>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-indigo-600 dark:text-cyan-400 font-extrabold hover:underline flex items-center gap-1 shrink-0 text-xs"
                    >
                      Read Guide →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Bottom CTA Banner */}
        <section className="rounded-3xl bg-gradient-to-r from-indigo-700 via-purple-700 to-cyan-600 p-8 md:p-10 text-white text-center shadow-xl space-y-4">
          <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-white/20 text-white border border-white/30 inline-block">
            Explore Your Options
          </span>
          <h3 className="text-2xl md:text-3xl font-black font-heading">
            Not Sure Which Stream Fits Your Child?
          </h3>
          <p className="text-xs md:text-sm text-indigo-100 max-w-xl mx-auto leading-relaxed">
            Try 10 questions free, then get the full assessment and category guidebook together for ₹99 through 20 November 2026 (₹299 after the offer).
          </p>
          <div className="pt-2">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-xs md:text-sm font-black text-indigo-700 shadow-xl hover:bg-cyan-50 transition-all cursor-pointer"
            >
              <span>🚀</span> Try the Test Demo
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
