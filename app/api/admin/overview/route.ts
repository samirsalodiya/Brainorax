import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const data = await withDb((db) => ({
    users: db.users
      .map((user) => {
        const safeUser = { ...user };
        delete safeUser.pin;
        return safeUser;
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    payments: db.payments,
    referrals: db.referrals,
    payouts: db.payouts,
    fraudFlags: db.fraudFlags,
    schools: db.schools,
    reviews: db.reviews || [],
    assessments: db.assessments.map((a) => ({
      id: a.id,
      userId: a.userId,
      track: a.track,
      status: a.status,
      currentIndex: a.currentIndex,
      totalQuestions: a.questionIds.length,
      scoresJson: a.scoresJson,
      report: a.report
        ? {
            topStreams: a.report.streamScores?.slice(0, 2).map((s) => s.label) || [],
            topCareers: a.report.topCareers?.slice(0, 2).map((c) => c.title) || [],
          }
        : undefined,
      createdAt: a.createdAt,
    })),
  }));

  return NextResponse.json(data);
}
