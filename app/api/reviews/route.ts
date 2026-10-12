import { NextRequest, NextResponse } from "next/server";
import { withDb } from "@/lib/db";
import type { Review } from "@/lib/types";

export async function GET() {
  const reviews = await withDb((db) => {
    const list = db.reviews || [];
    return list
      .filter((r) => r.status === "approved")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { name, city, role, rating, comment } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json({ error: "Please enter your valid name (at least 2 characters)." }, { status: 400 });
    }

    if (!city || typeof city !== "string" || city.trim().length < 2) {
      return NextResponse.json({ error: "Please enter your city / state (at least 2 characters)." }, { status: 400 });
    }

    if (!comment || typeof comment !== "string" || comment.trim().length < 5) {
      return NextResponse.json({ error: "Please enter your review / experience (at least 5 characters)." }, { status: 400 });
    }

    const numRating = Math.min(5, Math.max(1, Number(rating) || 5));

    const newReview: Review = {
      id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim(),
      city: city.trim(),
      role: (role && typeof role === "string" ? role.trim() : "Student") || "Student",
      rating: numRating,
      comment: comment.trim(),
      status: "pending", // Draft / Pending until approved by admin
      createdAt: new Date().toISOString(),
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
