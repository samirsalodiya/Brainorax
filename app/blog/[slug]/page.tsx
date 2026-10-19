import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import type { BlogPost } from "@/lib/blog";
import { getPublicBlogPost, getPublicBlogPosts } from "@/lib/blog-cms";
import { BlogMarkdown } from "@/components/blog-markdown";
import { BlogComments } from "@/components/blog-comments";
import { getAssessmentPrice, isLaunchOfferActive } from "@/lib/referral";

export const dynamic = "force-dynamic";

function renderInlineLinks(text: string) {
  const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    parts.push(
      <a
        key={`${match.index}-${match[1]}`}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800 dark:text-cyan-400 dark:decoration-cyan-700 dark:hover:text-cyan-300"
      >
        {match[1]}
      </a>,
    );
    lastIndex = linkPattern.lastIndex;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

function ArticleImage({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  return (
    <figure className="my-5 space-y-2">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
        <Image src={src} alt={alt} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
      </div>
      {caption && <figcaption className="text-xs text-slate-500 dark:text-slate-400">{caption}</figcaption>}
    </figure>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPost(slug);

  if (!post) return { title: "Blog | Brainorax" };

  return {
    metadataBase: new URL("https://www.brainorax.com"),
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      type: "article",
      publishedTime: Number.isNaN(new Date(post.date).getTime()) ? undefined : new Date(post.date).toISOString(),
      images: post.coverImage ? [{ url: post.coverImage.src, alt: post.coverImage.alt }] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const assessmentPrice = getAssessmentPrice();
  const offerActive = isLaunchOfferActive();
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getPublicBlogPost(slug), getPublicBlogPosts()]);

  if (!post) {
    notFound();
  }

  // Find other posts for recommendations
  const otherPosts = allPosts.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      {/* Breadcrumb & Article Header */}
      <article className="mx-auto w-full max-w-4xl px-4 pt-10 pb-16 flex-1 space-y-8">
        {/* Navigation Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Link href="/" className="hover:text-indigo-600 dark:hover:text-cyan-400">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-indigo-600 dark:hover:text-cyan-400">Blog</Link>
          <span>/</span>
          <span className="text-slate-700 dark:text-slate-300 truncate max-w-[200px] md:max-w-md">{post.title}</span>
        </nav>

        {/* Category & Metadata */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              {post.category}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">📅 {post.date}</span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">⏱️ {post.readTime}</span>
          </div>

          <h1 className="text-2xl md:text-4xl lg:text-5xl font-black font-heading tracking-tight text-slate-900 dark:text-white leading-tight">
            {post.title}
          </h1>

          <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {post.excerpt}
          </p>

          {/* Author Badge */}
          <div className="flex items-center gap-3 pt-2 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="h-11 w-11 rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-2xl shadow-sm">
              {post.author.avatar}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{post.author.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{post.author.role}</p>
            </div>
          </div>
        </div>

        {/* Hero Visual Card */}
        {post.coverImage ? (
          <ArticleImage src={post.coverImage.src} alt={post.coverImage.alt} />
        ) : (
          <div className={`w-full rounded-3xl bg-gradient-to-tr ${post.gradient} p-8 md:p-12 text-white text-center shadow-xl flex flex-col items-center justify-center relative overflow-hidden`}>
            <div className="absolute inset-0 bg-black/15 pointer-events-none" />
            <span className="text-7xl mb-3 relative z-10">{post.coverEmoji}</span>
            <span className="relative z-10 text-xs font-black uppercase tracking-widest text-cyan-200 bg-white/10 px-3.5 py-1 rounded-full border border-white/20">
              Brainorax Career Insight Guide
            </span>
          </div>
        )}

        {/* Key Takeaways Box */}
        {post.keyTakeaways.length > 0 && <section className="glass rounded-3xl p-6 md:p-8 border-2 border-indigo-200/80 dark:border-indigo-800/80 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3.5 shadow-md">
          <div className="flex items-center gap-2">
            <span className="text-xl">💡</span>
            <h3 className="text-base font-black uppercase tracking-wider text-indigo-900 dark:text-indigo-200 font-heading">
              Key Takeaways & Quick Summary
            </h3>
          </div>
          <ul className="space-y-2 text-xs md:text-sm text-slate-700 dark:text-slate-300">
            {post.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-emerald-500 font-bold shrink-0">✓</span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </section>}

        {/* Article Body Content */}
        <div className="space-y-8 pt-4">
          {post.bodyMarkdown ? <BlogMarkdown content={post.bodyMarkdown} /> : post.sections.map((section, idx) => (
            <section key={idx} className="space-y-4">
              <h2 className="text-xl md:text-2xl font-black font-heading text-slate-900 dark:text-white">
                {section.heading}
              </h2>

              <div className="space-y-3 text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {section.body.map((p, pIdx) => (
                  <p key={pIdx}>{renderInlineLinks(p)}</p>
                ))}
              </div>

              {section.highlight && (
                <div className="p-4 md:p-5 rounded-2xl bg-amber-500/10 border-l-4 border-amber-500 text-slate-800 dark:text-amber-200 text-sm md:text-base font-semibold my-4">
                  💬 &ldquo;{section.highlight}&rdquo;
                </div>
              )}

              {section.image && <ArticleImage {...section.image} />}

              {section.subsections?.map((subsection, subIdx) => (
                <div key={subIdx} className="space-y-3 pt-3">
                  <h3 className="text-lg md:text-xl font-extrabold font-heading text-slate-900 dark:text-white">
                    {subsection.heading}
                  </h3>
                  <div className="space-y-3 text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {subsection.body.map((p, pIdx) => <p key={pIdx}>{renderInlineLinks(p)}</p>)}
                  </div>
                  {subsection.image && <ArticleImage {...subsection.image} />}
                </div>
              ))}

              {section.table && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                    <thead className="bg-indigo-50 dark:bg-slate-800/80">
                      <tr>{section.table.headers.map((header) => <th key={header} className="p-3 font-bold text-slate-900 dark:text-white">{header}</th>)}</tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="border-t border-slate-200 dark:border-slate-800">
                          {row.map((cell, cellIdx) => <td key={cellIdx} className="p-3 align-top text-slate-700 dark:text-slate-300">{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.subpoints && (
                <ul className="space-y-2.5 pt-2">
                  {section.subpoints.map((sub, sIdx) => (
                    <li key={sIdx} className="glass p-3.5 rounded-2xl text-xs md:text-sm text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800/60 flex items-start gap-2.5">
                      <span className="text-indigo-600 dark:text-cyan-400 font-bold shrink-0">•</span>
                      <span>{sub}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {post.sources && post.sources.length > 0 && (
          <section className="space-y-3 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-black font-heading text-slate-900 dark:text-white">Sources and further reading</h2>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              {post.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 underline underline-offset-2 dark:text-cyan-400">
                    {source.title}
                  </a>
                  {source.note && <span> — {source.note}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        <BlogComments slug={post.slug} />

        {/* Tags */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400">Related Tags:</span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* In-Article Call to Action Card */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-700 via-purple-700 to-cyan-600 p-8 text-white text-center shadow-xl space-y-4">
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 text-white border border-white/30 inline-block">
            Student Stream Guidance
          </span>
          <h3 className="text-xl md:text-2xl font-black font-heading">
            Explore Your Possible Next Steps
          </h3>
          <p className="text-xs md:text-sm text-indigo-100 max-w-lg mx-auto">
            {offerActive ? "Complete all 100 questions and receive your result for free through 20 November 2026." : `The assessment currently costs ₹${assessmentPrice}.`} Results are exploratory guidance, not a diagnosis or a guaranteed outcome.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/signup"
              className="rounded-full bg-white px-6 py-3 text-xs md:text-sm font-black text-indigo-700 shadow-xl hover:bg-cyan-50 transition-all cursor-pointer"
            >
              <span>🚀</span> Start Career Assessment
            </Link>
            <Link
              href="/#pricing"
              className="rounded-full bg-indigo-900/40 border border-white/20 px-6 py-3 text-xs md:text-sm font-bold text-white hover:bg-indigo-900/60 transition-all"
            >
              View Current Pricing
            </Link>
          </div>
        </div>

        {/* Read Next Recommendations */}
        <div className="pt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg md:text-xl font-black font-heading text-slate-900 dark:text-white">
              Recommended Reading
            </h3>
            <Link href="/blog" className="text-xs font-bold text-indigo-600 dark:text-cyan-400 hover:underline">
              View All Guides →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {otherPosts.map((rec) => (
              <Link
                key={rec.slug}
                href={`/blog/${rec.slug}`}
                className="glass rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="font-bold text-indigo-600 dark:text-cyan-400 uppercase">{rec.category}</span>
                    <span>{rec.readTime}</span>
                  </div>
                  <h4 className="text-xs md:text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2">
                    {rec.title}
                  </h4>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-bold text-indigo-600 dark:text-cyan-400">
                  Read Guide →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </article>

      <SiteFooter />
    </div>
  );
}
