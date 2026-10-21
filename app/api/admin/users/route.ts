import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export async function DELETE(request: NextRequest) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const userId = request.nextUrl.searchParams.get("id")?.trim();
  if (!userId) return NextResponse.json({ error: "User ID is required" }, { status: 400 });
  if (userId === admin.id) return NextResponse.json({ error: "You cannot delete your own admin account here" }, { status: 400 });

  const { data: target, error: lookupError } = await supabase
    .from("users")
    .select("id, role, phone")
    .eq("id", userId)
    .maybeSingle();
  if (lookupError) return NextResponse.json({ error: "Unable to locate this account" }, { status: 500 });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (target.role !== "student") return NextResponse.json({ error: "Only student accounts can be deleted from this list" }, { status: 400 });

  const deleteRows = async (table: string, column: string, value: string) => {
    const { error } = await supabase.from(table).delete().eq(column, value);
    return error;
  };

  // Remove dependent personal/account records first so a failed cleanup never
  // leaves a deleted user with orphaned assessment or referral data.
  const dependentDeletes: Array<[string, string, string]> = [
    ["assessments", "user_id", userId],
    ["payments", "user_id", userId],
    ["payouts", "user_id", userId],
    ["referrals", "referrer_user_id", userId],
    ["referrals", "referred_user_id", userId],
    ["school_students", "user_id", userId],
    ["fraud_flags", "user_id", userId],
    ["fraud_flags", "related_user_id", userId],
    ["blog_comments", "user_id", userId],
    ["otps", "phone", target.phone],
  ];

  for (const [table, column, value] of dependentDeletes) {
    const error = await deleteRows(table, column, value);
    if (error) {
      console.error(`Admin user deletion stopped at ${table}:`, error.message);
      return NextResponse.json({ error: "Account cleanup failed. The user record was retained." }, { status: 500 });
    }
  }

  const { error: deleteError } = await supabase.from("users").delete().eq("id", userId);
  if (deleteError) {
    console.error("Admin user deletion failed:", deleteError.message);
    return NextResponse.json({ error: "Unable to delete this user account" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
