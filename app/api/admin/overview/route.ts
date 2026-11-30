import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { habitTrackForProfile } from "@/lib/habit-tracker";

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

  const istDate = (daysAgo = 0) => new Date(Date.now() + 330 * 60_000 - daysAgo * 86_400_000).toISOString().slice(0, 10);
  const today = istDate();
  const firstDay = istDate(6);
  const paidUserIds = new Set(data.payments.filter((payment) => payment.status === "success").map((payment) => payment.userId));
  const eligibleUserIds = new Set(
    data.users
      .filter((candidate) => candidate.role === "student" && habitTrackForProfile(candidate.classGrade, candidate.role))
      .filter((candidate) => paidUserIds.has(candidate.id))
      .map((candidate) => candidate.id),
  );
  const { data: checkins, error: checkinError } = await supabase
    .from("daily_habit_checkins")
    .select("checkin_date,user_id,habits")
    .gte("checkin_date", firstDay)
    .lte("checkin_date", today);

  const dailyUsers = new Map<string, Set<string>>();
  if (!checkinError) {
    for (const checkin of checkins ?? []) {
      if (!eligibleUserIds.has(checkin.user_id)) continue;
      const habitValues = checkin.habits && typeof checkin.habits === "object" ? Object.values(checkin.habits as Record<string, unknown>) : [];
      if (!habitValues.some((value) => typeof value === "boolean")) continue;
      const usersForDay = dailyUsers.get(checkin.checkin_date) ?? new Set<string>();
      usersForDay.add(checkin.user_id);
      dailyUsers.set(checkin.checkin_date, usersForDay);
    }
  }
  const habitActivity = {
    today,
    eligiblePaidUsers: eligibleUserIds.size,
    todayCheckins: checkinError ? null : dailyUsers.get(today)?.size ?? 0,
    last7Days: Array.from({ length: 7 }, (_, index) => {
      const date = istDate(6 - index);
      return { date, checkins: checkinError ? null : dailyUsers.get(date)?.size ?? 0 };
    }),
  };

  return NextResponse.json({ ...data, habitActivity });
}
