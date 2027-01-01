import { randomBytes, randomUUID } from "node:crypto";
import { hashSecret } from "@/lib/secret-hash";
import { supabase } from "@/lib/supabase";

// Demo-partner (no plan purchased) limits: 1 school, 1 teacher + 3 students, Brainorax branding only.
export const DEMO_PARTNER_MAX_SCHOOLS = 2;
export const DEMO_PARTNER_SCHOOL_SEATS = 4; // 1 teacher + 3 students
export const PAID_PARTNER_DEMO_SCHOOL_SEATS = 25; // 5 students + 20 teachers

export type PartnerSchoolInput = {
  name: string; principalName: string; email: string; phone: string; password: string;
  institutionType?: string; categories?: string[];
};

type Result = { ok: true; schoolId: string; principalId: string; expiresAt: string } | { ok: false; status: number; error: string };

export function parsePartnerSchoolInput(body: Record<string, unknown>): PartnerSchoolInput | string {
  const input: PartnerSchoolInput = {
    name: String(body.name || "").trim().slice(0, 140),
    principalName: String(body.principalName || "").trim().slice(0, 100),
    email: String(body.email || "").trim().toLowerCase().slice(0, 180),
    phone: String(body.phone || "").replace(/\D/g, ""),
    password: String(body.password || ""),
    institutionType: String(body.institutionType || "school"),
    categories: Array.isArray(body.categories) ? (body.categories as string[]) : undefined,
  };
  if (!input.name || !input.principalName || !/^\S+@\S+\.\S+$/.test(input.email) || input.phone.length !== 10 || input.password.length < 8 || input.password.length > 128) {
    return "Please fill in all required details (institution name, principal, email, 10-digit phone, password of at least 8 characters).";
  }
  if (!["school", "college", "university", "institute"].includes(input.institutionType!)) return "Invalid institution type.";
  return input;
}

/** Creates a 48-hour demo school under a partner. Demo schools do not use partner slots/seats. */
export async function createPartnerDemoSchool(partner: { id: string; planCode: string }, input: PartnerSchoolInput): Promise<Result> {
  const isDemoPartner = partner.planCode === "demo";

  if (isDemoPartner) {
    const { count } = await supabase.from("schools").select("id", { count: "exact", head: true }).eq("partner_id", partner.id);
    if ((count || 0) >= DEMO_PARTNER_MAX_SCHOOLS) {
      return { ok: false, status: 403, error: "Demo partner accounts can create only 1 demo school. Purchase a partner plan to add more." };
    }
  }

  const { data: existing } = await supabase.from("schools").select("id").ilike("email", input.email).limit(1);
  if (existing && existing.length > 0) return { ok: false, status: 409, error: "An institution workspace already uses this email." };

  const { hash: schHash, salt: schSalt } = hashSecret(input.password);
  const { hash: priHash, salt: priSalt } = hashSecret(input.password);
  const slugBase = input.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "institution";
  const schoolId = randomUUID();
  const principalId = randomUUID();
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

  const { error: schoolErr } = await supabase.from("schools").insert({
    id: schoolId,
    name: input.name,
    principal_name: input.principalName,
    phone: input.phone,
    email: input.email,
    password_hash: schHash,
    password_salt: schSalt,
    institution_type: input.institutionType || "school",
    enabled_categories: input.categories || ["Class 9–10", "Class 11–12", "After Graduate"],
    seat_limit: isDemoPartner ? DEMO_PARTNER_SCHOOL_SEATS : PAID_PARTNER_DEMO_SCHOOL_SEATS,
    status: "active",
    tenant_slug: `${slugBase}-${randomBytes(3).toString("hex")}`,
    // Partner-created workspaces are still 48-hour demos; demo_only and
    // demo_expires_at carry that state. Keep plan_code on the DB's canonical
    // legacy value rather than partner-only labels rejected by its check.
    plan_code: "legacy",
    plan_amount: 0,
    payment_status: "legacy",
    subscription_started_at: new Date().toISOString(),
    subscription_ends_at: expiresAt,
    demo_only: true,
    demo_expires_at: expiresAt,
    partner_id: partner.id,
    partner_student_seats: null,
  });
  if (schoolErr) {
    if (schoolErr.code === "23505") return { ok: false, status: 409, error: "An institution with this email already exists." };
    console.error("Partner school creation failed:", schoolErr.message);
    return { ok: false, status: 503, error: "Institution creation failed. Please retry." };
  }

  const { error: userErr } = await supabase.from("users").insert({
    id: principalId,
    name: input.principalName,
    phone: input.phone,
    whatsapp: input.phone,
    class_grade: "-",
    email: input.email,
    marketing_consent: false,
    partner_sharing_consent: false,
    data_use_consent: false,
    school_name: input.name,
    role: "school",
    referral_code: null,
    referred_by_code: null,
    wallet_balance: 0,
    referral_count: 0,
    pending_referrals: 0,
    login_password_hash: priHash,
    login_password_salt: priSalt,
    school_id: schoolId,
  });
  if (userErr) {
    console.error("Partner school principal creation failed:", userErr.message);
    await supabase.from("schools").delete().eq("id", schoolId);
    return { ok: false, status: 503, error: "Institution creation failed. Please retry." };
  }

  return { ok: true, schoolId, principalId, expiresAt };
}
