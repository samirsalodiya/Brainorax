import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const { payoutId, status } = await req.json();
  const payout = await withDb((db) => {
    const p = db.payouts.find((x) => x.id === payoutId);
    if (!p) return null;
    if (status === "paid" || status === "rejected" || status === "processing") {
      p.status = status;
    }
    return p;
  });
  if (!payout) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, payout });
}
