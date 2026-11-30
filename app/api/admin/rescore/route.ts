import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { computeReport } from "@/lib/report";
import { ALL_QUESTIONS } from "@/lib/questions";
import type { Assessment, CareerReport } from "@/lib/types";

/**
 * POST /api/admin/rescore
 * Re-computes reports for all completed assessments and saves them back.
 * Run ONCE after deploying the adjustDisplayScore change so that old tests
 * also show the boosted Mindset / Aptitude scores.
 *
 * Access: Admin session required.
 */
export async function POST() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  // Fetch all completed assessments
  const { data: rows, error } = await supabase
    .from("assessments")
    .select("id, track, question_ids, answers, status")
    .eq("status", "completed")
    .order("id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!rows || rows.length === 0) {
    return NextResponse.json({ updated: 0, message: "No completed assessments found." });
  }

  let updated = 0;
  let failed  = 0;
  const errors: string[] = [];

  for (const row of rows) {
    try {
      const assessment: Assessment = {
        id:            row.id,
        userId:        "",
        track:         row.track ?? "junior",
        questionIds:   row.question_ids ?? [],
        answers:       row.answers ?? {},
        status:        "completed",
        scoresJson:    {},
        currentIndex:  0,
        guideUnlocked: false,
        createdAt:     "",
      };

      const report: CareerReport = computeReport(assessment, ALL_QUESTIONS);

      const { error: updateError } = await supabase
        .from("assessments")
        .update({ report })
        .eq("id", row.id);

      if (updateError) {
        failed++;
        errors.push(`${row.id}: ${updateError.message}`);
      } else {
        updated++;
      }
    } catch (err) {
      failed++;
      errors.push(`${row.id}: ${String(err)}`);
    }
  }

  return NextResponse.json({
    total:   rows.length,
    updated,
    failed,
    errors:  errors.slice(0, 20),
    message: `Rescore complete. ${updated} updated, ${failed} failed.`,
  });
}
