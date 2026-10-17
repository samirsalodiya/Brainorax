"use client";

import { useEffect, useState } from "react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import type { Review } from "@/lib/types";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [role, setRole] = useState("Class 10 Student");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Filter State
  const [filterRating, setFilterRating] = useState<number | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    try {
      setLoading(true);
      const res = await fetch("/api/reviews");
      const data = await res.json();
      if (data.reviews) {
        setReviews(data.reviews);
      }
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, city, role, rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit review");
      }

      setSubmitSuccess(true);
      setName("");
      setCity("");
      setComment("");
      setRating(5);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  }

  function formatDateTime(isoStr: string) {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return isoStr;
    }
  }

  const filteredReviews = reviews.filter((r) => {
    if (filterRating !== "all" && r.rating !== filterRating) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchName = r.name.toLowerCase().includes(term);
      const matchCity = r.city.toLowerCase().includes(term);
      const matchText = r.comment.toLowerCase().includes(term);
      return matchName || matchCity || matchText;
    }
    return true;
  });
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="flex min-h-screen flex-col aptora-grid bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors">
      <SiteNav />

      {/* Main Container */}
      <main className="mx-auto w-full max-w-6xl px-4 py-8 md:py-12">
        {/* Hero Banner Section */}
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-black uppercase tracking-wider bg-amber-400/10 text-amber-600 dark:text-amber-400 border border-amber-400/25">
            <span>⭐</span> Community Feedback
          </div>

          <h1 className="text-3xl font-black md:text-5xl font-heading tracking-tight text-slate-900 dark:text-white">
            User Reviews & Experiences
          </h1>

          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Reviews are submitted by users and displayed after moderation. They are not identity-verified endorsements.
          </p>

          {/* Social Proof & Rating Summary Strip */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs md:text-sm font-semibold">
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl glass bg-white/90 dark:bg-slate-900/90 shadow-sm border border-slate-200 dark:border-slate-800">
              <span className="text-xl font-black text-amber-500 font-heading">{averageRating ?? "—"}{averageRating ? " / 5" : ""}</span>
              {averageRating && <div className="flex text-amber-400 text-sm">★★★★★</div>}
              <span className="text-slate-500 dark:text-slate-400 font-normal">{reviews.length} published {reviews.length === 1 ? "review" : "reviews"}</span>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl glass bg-white/90 dark:bg-slate-900/90 shadow-sm border border-slate-200 dark:border-slate-800">
              <span className="text-xl font-black text-indigo-600 dark:text-cyan-400 font-heading">✦</span>
              <span className="text-slate-500 dark:text-slate-400 font-normal">Reviewed before publication</span>
            </div>

            <button
              onClick={() => {
                setShowModal(true);
                setSubmitSuccess(false);
                setSubmitError("");
              }}
              className="btn-primary px-6 py-2.5 text-xs md:text-sm font-extrabold shadow-lg shadow-indigo-500/25 flex items-center gap-2 cursor-pointer"
            >
              <span>✍️</span> Share Your Review
            </button>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <section className="mt-10 flex flex-col md:flex-row items-center justify-between gap-4 glass rounded-2xl p-4 shadow-sm border border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Filter:</span>
            {(["all", 5, 4, 3] as const).map((star) => (
              <button
                key={star}
                onClick={() => setFilterRating(star)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  filterRating === star
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {star === "all" ? "All Reviews" : `${star} Stars ★`}
              </button>
            ))}
          </div>

          <div className="w-full md:w-72">
            <input
              type="text"
              placeholder="Search by student, city, or keyword…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-3.5 py-2 text-xs font-medium placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </section>

        {/* Reviews Cards Grid */}
        <section className="mt-8">
          {loading ? (
            <div className="p-16 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
              <p className="mt-3 text-sm font-semibold text-slate-500">Loading published reviews…</p>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="p-12 text-center glass rounded-3xl border border-slate-200 dark:border-slate-800">
              <span className="text-3xl">📝</span>
              <h3 className="mt-2 text-base font-bold text-slate-800 dark:text-slate-200">No reviews found</h3>
              <p className="text-xs text-slate-500 mt-1">Try adjusting your filter or be the first to share your experience!</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-4 btn-primary px-5 py-2 text-xs font-bold"
              >
                Submit a Review
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredReviews.map((r) => (
                <div
                  key={r.id}
                  className="glass rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all border border-slate-200/80 dark:border-slate-800/80 flex flex-col justify-between group hover:border-indigo-500/40"
                >
                  <div>
                    {/* User Profile Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white font-heading">
                          {r.name}
                        </h3>
                        <p className="text-xs font-semibold text-indigo-600 dark:text-cyan-400 mt-0.5">
                          📍 {r.city}
                        </p>
                      </div>

                      <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {r.role}
                      </span>
                    </div>

                    {/* Star Rating */}
                    <div className="mt-3 flex items-center gap-1.5">
                      <div className="flex text-amber-400 text-sm">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                        {r.rating}.0
                      </span>
                    </div>

                    {/* Comment Text */}
                    <p className="mt-3 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                      &ldquo;{r.comment}&rdquo;
                    </p>
                  </div>

                  {/* Date & Time Footer */}
                  <div className="mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <span>🕒</span> {formatDateTime(r.createdAt)}
                    </span>
                    <span className="text-emerald-500 font-semibold flex items-center gap-1">
                      <span>✓</span> Published after moderation
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Review Submission Modal / Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-[32px] glass bg-white dark:bg-slate-900 p-6 md:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 relative my-8">
            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              ✕
            </button>

            {submitSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="mx-auto h-16 w-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center text-3xl">
                  ✓
                </div>
                <h3 className="text-2xl font-black font-heading text-slate-900 dark:text-white">
                  Thank You for Your Review!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
                  Your feedback has been saved as a draft. It will be reviewed by our team and will be displayed live on the website once approved by admin.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setShowModal(false)}
                    className="btn-primary px-6 py-2.5 text-sm font-bold"
                  >
                    Close Window
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-500/20">
                  Student & Parent Voice
                </div>

                <h2 className="mt-2 text-2xl font-black font-heading text-slate-900 dark:text-white">
                  Write Your Review
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Reviews are saved as draft first and published to the website after admin approval.
                </p>

                {submitError && (
                  <div className="mt-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-3 text-xs font-semibold text-red-600 dark:text-red-400">
                    {submitError}
                  </div>
                )}

                <form onSubmit={handleSubmitReview} className="mt-5 space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aarav Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        City & State *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Pune, MH"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Your Category / Role
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Class 10 Student">Class 10 Student</option>
                        <option value="Class 9 Student">Class 9 Student</option>
                        <option value="Class 11 Student">Class 11 Student</option>
                        <option value="Class 12 Student">Class 12 Student</option>
                        <option value="Parent">Parent of Student</option>
                        <option value="School Educator">School Educator</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Rating (Stars)
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className={`text-2xl transition-transform hover:scale-125 cursor-pointer ${
                            star <= rating ? "text-amber-400" : "text-slate-300 dark:text-slate-600"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                      <span className="text-xs font-bold text-slate-500 font-mono ml-2">
                        {rating} out of 5 stars
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Your Feedback / Experience *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Share how the assessment helped you or your child choose a stream or career..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 p-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                    ></textarea>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary px-6 py-2.5 text-xs font-extrabold shadow-lg shadow-indigo-500/25"
                    >
                      {submitting ? "Submitting Draft…" : "Submit for Moderation"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Site Footer */}
      <SiteFooter />
    </div>
  );
}
