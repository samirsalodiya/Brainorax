import { NextRequest, NextResponse } from "next/server";
import { withDb } from "@/lib/db";
import type { Review } from "@/lib/types";

export async function GET(req: NextRequest) {
  const limitParam = Number(req.nextUrl.searchParams.get("limit"));
  const limit = Number.isInteger(limitParam) && limitParam > 0 ? Math.min(limitParam, 8) : undefined;
  const reviews = await withDb((db) => {
    const list = db.reviews || [];
    const approved = list
      .filter((r) => r.status === "approved")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return limit ? approved.slice(0, limit) : approved;
  });

  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { name, city, role, rating, comment, product, consentToPublish } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json({ error: "Please enter your valid name (at least 2 characters)." }, { status: 400 });
    }
    if (name.trim().length > 80) {
      return NextResponse.json({ error: "Your display name must be 80 characters or fewer." }, { status: 400 });
    }

    if (city !== undefined && (typeof city !== "string" || city.trim().length > 100)) {
      return NextResponse.json({ error: "Please enter a valid city / state." }, { status: 400 });
    }

    if (!comment || typeof comment !== "string" || comment.trim().length < 5 || comment.trim().length > 2000) {
      return NextResponse.json({ error: "Please enter your review in 5–2,000 characters." }, { status: 400 });
    }

    if (product !== "assessment" && product !== "pdf_guide") {
      return NextResponse.json({ error: "Please select whether your review is about the assessment or PDF guide." }, { status: 400 });
    }

    if (consentToPublish !== true) {
      return NextResponse.json({ error: "Please confirm that you give permission for this review to be published." }, { status: 400 });
    }

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json({ error: "Please choose a rating from 1 to 5 stars." }, { status: 400 });
    }

    if (role !== undefined && (typeof role !== "string" || role.length > 100)) {
      return NextResponse.json({ error: "Please choose a valid category." }, { status: 400 });
    }

    const submittedAt = new Date().toISOString();

    const newReview: Review = {
      id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim(),
      city: typeof city === "string" ? city.trim() : "",
      role: (role && typeof role === "string" ? role.trim() : "") || "Not specified",
      product,
      rating: numRating,
      comment: comment.trim(),
      consentToPublish: true,
      consentAt: submittedAt,
      status: "pending", // Draft / Pending until approved by admin
      createdAt: submittedAt,
    };

    await withDb((db) => {
      db.reviews = db.reviews || [];
      db.reviews.push(newReview);
    });

    return NextResponse.json({
      success: true,
      message: "Your review has been submitted for moderation! It will go live after admin approval.",
      review: newReview,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit review." },
      { status: 500 }
    );
  }
}
