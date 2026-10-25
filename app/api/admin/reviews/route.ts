import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 403 });
  }

  const reviews = await withDb((db) => {
    return (db.reviews || []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  });

  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const { reviewId, action } = body as {
    reviewId: string;
    action: "approve" | "reject" | "pending" | "delete";
  };

  if (!reviewId || !action) {
    return NextResponse.json({ error: "Missing reviewId or action" }, { status: 400 });
  }

  const result = await withDb((db) => {
    db.reviews = db.reviews || [];
    const idx = db.reviews.findIndex((r) => r.id === reviewId);
    if (idx === -1) {
      return { error: "Review not found", status: 404 };
    }

    if (action === "approve") {
      if (!db.reviews[idx].consentToPublish) {
        return { error: "Publication permission must be recorded before this review can be published.", status: 400 };
      }
      db.reviews[idx].status = "approved";
    } else if (action === "reject") {
      db.reviews[idx].status = "rejected";
    } else if (action === "pending") {
      db.reviews[idx].status = "pending";
    } else if (action === "delete") {
      db.reviews.splice(idx, 1);
    } else {
      return { error: "Invalid action", status: 400 };
    }

    return { success: true, reviews: db.reviews };
  });

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status || 400 });
  }

  return NextResponse.json(result);
}
