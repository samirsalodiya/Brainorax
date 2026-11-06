import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "student" || !user.schoolId) return NextResponse.json({ required: false });
  const { data: settings, error } = await supabase.from("school_billing_settings").select("student_access_mode,student_fee_paise,gateway_key_id").eq("school_id", user.schoolId).maybeSingle();
  if (error) return NextResponse.json({ error: "School billing database setup is required." }, { status: 503 });
  if (!settings || settings.student_access_mode === "free") return NextResponse.json({ required: false, paid: true });
  const { data: paidRow, error: paymentError } = await supabase.from("school_student_access_payments").select("id").eq("school_id", user.schoolId).eq("student_user_id", user.id).eq("status", "paid").limit(1).maybeSingle();
  if (paymentError) return NextResponse.json({ error: "Could not check student payment status." }, { status: 503 });
  return NextResponse.json({ required: true, paid: Boolean(paidRow), amountPaise: settings.student_fee_paise, keyId: settings.gateway_key_id || null });
}
