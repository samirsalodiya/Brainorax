import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const emailPattern = /^\S+@\S+\.\S+$/;

export async function GET(_request: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return NextResponse.json({ error: "This proposal link is invalid." }, { status: 404 });
  const { data, error } = await supabase.from("partner_proposals")
    .select("id,proposal_code,status,partner_name,company,email,phone,proposal_data,expires_at,created_at,signed_at,signer_full_name,signer_email")
    .eq("access_token_hash", digest(token)).maybeSingle();
  if (error || !data) return NextResponse.json({ error: "This proposal link is invalid or unavailable." }, { status: 404 });
  if (data.status !== "signed" && Date.parse(data.expires_at) <= Date.now()) {
    await supabase.from("partner_proposals").update({ status: "expired" }).eq("id", data.id).neq("status", "signed");
    return NextResponse.json({ error: "This proposal has expired. Contact Brainorax for an updated link." }, { status: 410 });
  }
  if (data.status === "sent") await supabase.from("partner_proposals").update({ status: "viewed", viewed_at: new Date().toISOString() }).eq("id", data.id).eq("status", "sent");
  return NextResponse.json({ proposal: data }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return NextResponse.json({ error: "This proposal link is invalid." }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const fullName = String(body.fullName || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 254).toLowerCase();
  const accepted = body.accepted === true;
  const signature = String(body.signature || "").trim().slice(0, 120);
  if (fullName.length < 2 || !emailPattern.test(email) || !accepted || signature.length < 2) {
    return NextResponse.json({ error: "Enter your name and email, type your signature, and accept the proposal terms." }, { status: 400 });
  }
  const { data: proposal, error: lookupError } = await supabase.from("partner_proposals")
    .select("id,status,email,expires_at").eq("access_token_hash", digest(token)).maybeSingle();
  if (lookupError || !proposal) return NextResponse.json({ error: "This proposal link is invalid." }, { status: 404 });
  if (proposal.status === "signed") return NextResponse.json({ error: "This proposal has already been signed." }, { status: 409 });
  if (Date.parse(proposal.expires_at) <= Date.now()) {
    await supabase.from("partner_proposals").update({ status: "expired" }).eq("id", proposal.id).neq("status", "signed");
    return NextResponse.json({ error: "This proposal has expired. Contact Brainorax for a new link." }, { status: 410 });
  }
  if (email !== proposal.email.toLowerCase()) return NextResponse.json({ error: "Use the email address this proposal was sent to." }, { status: 403 });
  const { data, error } = await supabase.from("partner_proposals").update({
    status: "signed", signed_at: new Date().toISOString(), signer_full_name: fullName,
    signer_email: email, signature_text: signature, accepted_terms: true,
    signed_user_agent: (request.headers.get("user-agent") || "").slice(0, 500),
  }).eq("id", proposal.id).in("status", ["sent", "viewed"]).gt("expires_at", new Date().toISOString())
    .select("id,proposal_code,status,signed_at,signer_full_name,signer_email,partner_name,company,phone,proposal_data,expires_at,created_at").maybeSingle();
  if (error || !data) return NextResponse.json({ error: "Proposal signing failed or this proposal is no longer available." }, { status: 409 });
  return NextResponse.json({ proposal: data });
}
