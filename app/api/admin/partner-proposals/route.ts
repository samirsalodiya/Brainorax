import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { PARTNER_PLANS } from "@/lib/partner-plans";
import { SCHOOL_PLANS } from "@/lib/b2b-plans";
import { decryptSchoolGatewaySecret, encryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const clean = (value: unknown, max = 180) => String(value ?? "").trim().slice(0, max);

export async function GET(request: NextRequest) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const { data, error } = await supabase.from("partner_proposals")
    .select("id,proposal_code,status,partner_name,company,email,phone,proposal_data,expires_at,created_at,viewed_at,signed_at,signer_full_name,signer_email,access_token_encrypted")
    .order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "Proposal storage is not ready. Apply migration 202612120001_partner_proposals.sql." }, { status: 503 });
  const origin = request.nextUrl.origin;
  return NextResponse.json({ proposals: (data || []).map(({ access_token_encrypted, ...proposal }) => {
    try { return { ...proposal, url: `${origin}/partner-proposal/${decryptSchoolGatewaySecret(access_token_encrypted)}` }; }
    catch { return { ...proposal, url: null }; }
  }) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const partnerName = clean(body.partnerName, 120);
  const company = clean(body.company, 160);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 32);
  const planCode = clean(body.planCode, 32);
  const plan = PARTNER_PLANS.find((item) => item.code === planCode);
  const expiryDays = Math.max(1, Math.min(30, Number(body.expiryDays) || 14));
  if (!partnerName || !company || !/^\S+@\S+\.\S+$/.test(email) || !phone || !plan) {
    return NextResponse.json({ error: "Enter partner name, company, valid email, phone, and a current commission plan." }, { status: 400 });
  }
  const customTerms = clean(body.customTerms, 3000);
  const token = randomBytes(32).toString("base64url");
  const code = `BP-${new Date().getUTCFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
  const expiresAt = new Date(Date.now() + expiryDays * 86400000).toISOString();
  const proposalData = {
    planCode: plan.code,
    planName: plan.name,
    monthlyPartnerFee: plan.amount,
    commissionPercent: plan.commissionPercent,
    schoolPlans: SCHOOL_PLANS.filter((item) => item.code !== "custom").map((item) => ({ name: item.name, seats: item.seats, basePrice: item.schoolAmount, gstPercent: 18 })),
    payoutTerms: "Commission payout is processed on the fourth working day after the sale (after three full working days), subject to verified payment and applicable terms.",
    paymentFlow: "School plan payments are collected through Brainorax checkout. Partner commission is calculated on eligible paid sales. GST is shown separately where applicable.",
    responsibilities: "Partner provides accurate product information, supports school onboarding, follows Brainorax brand guidance, and handles school communications agreed between the parties.",
    privacy: "Both parties must protect school and learner information and use it only to deliver the agreed services, in line with applicable privacy obligations.",
    customTerms,
    term: "This proposal is valid until the expiry date shown above. The partnership begins after both parties accept the final agreement and any required subscription payment is confirmed.",
    signatureNote: "Typed electronic acceptance record. It records signer name, email, timestamp, browser details, and consent; it is not Aadhaar eSign or a certificate-based digital signature.",
  };
  const { data, error } = await supabase.from("partner_proposals").insert({
    proposal_code: code, access_token_hash: digest(token), access_token_encrypted: encryptSchoolGatewaySecret(token), status: "sent", partner_name: partnerName,
    company, email, phone, proposal_data: proposalData, expires_at: expiresAt, created_by: admin.id,
  }).select("id,proposal_code,status,partner_name,company,email,phone,proposal_data,expires_at,created_at").single();
  if (error) return NextResponse.json({ error: "Could not save proposal. Confirm the proposal migration has been applied." }, { status: 503 });
  const origin = request.nextUrl.origin;
  return NextResponse.json({ proposal: data, url: `${origin}/partner-proposal/${token}` }, { status: 201 });
}
