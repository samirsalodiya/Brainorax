import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  let partner;
  try { partner = await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }

  const body = await request.json().catch(() => ({}));
  const code = String(body.code || "").trim().toUpperCase();
  if (!/^BP-[A-F0-9]{24}$/.test(code)) {
    return NextResponse.json({ error: "Enter the complete partner pass code." }, { status: 400 });
  }

  const codeHash = crypto.createHash("sha256").update(code).digest("hex");
  const { data, error } = await supabase.rpc("partner_redeem_complimentary_pass", {
    p_partner_id: partner.id,
    p_code_hash: codeHash,
  });
  if (error) {
    const message = error.message || "";
    const errors: Record<string, string> = {
      PARTNER_PASS_INVALID: "This pass code is not valid.",
      PARTNER_PASS_INACTIVE: "This pass has been revoked. Contact Brainorax support.",
      PARTNER_PASS_EXPIRED: "This pass has expired.",
      PARTNER_PASS_USED: "This pass has already been used.",
      PARTNER_PASS_WRONG_ACCOUNT: "This pass was created for a different partner account.",
      PARTNER_BLOCKED: "This partner account is blocked. Contact Brainorax support.",
      PARTNER_PLAN_ALREADY_ACTIVE: "Your partner plan is already active. The pass was not used.",
    };
    const known = Object.entries(errors).find(([key]) => message.includes(key));
    if (known) return NextResponse.json({ error: known[1] }, { status: 400 });
    console.error("Partner complimentary pass redemption failed:", message);
    return NextResponse.json({ error: "Could not redeem this pass right now. Please retry or contact support." }, { status: 503 });
  }

  return NextResponse.json({ ok: true, ...(typeof data === "object" && data ? data : {}) });
}
