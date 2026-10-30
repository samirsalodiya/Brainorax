import crypto, { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

const digest = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const { data, error } = await supabase.from("school_demo_passes").select("id,created_at,expires_at,redeemed_at,redeemed_school_id").order("created_at", { ascending: false }).limit(50);
  if (error) return NextResponse.json({ error: "Could not load school demo passes. Apply the school demo migration first." }, { status: 503 });
  return NextResponse.json({ passes: data || [] });
}

export async function POST() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const code = `BD-${randomBytes(6).toString("hex").toUpperCase()}`;
  const { error } = await supabase.from("school_demo_passes").insert({ code_hash: digest(code), created_by: user.id });
  if (error) return NextResponse.json({ error: "Could not create a pass. Apply the school demo migration and retry." }, { status: 503 });
  return NextResponse.json({ ok: true, code, message: "Share once with the institution; this pass can be redeemed one time." }, { status: 201 });
}
