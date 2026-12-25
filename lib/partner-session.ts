import { cookies } from "next/headers";
import { supabase } from "./supabase";

const COOKIE = "brainorax_partner_session";

export type PartnerSession = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: "active" | "blocked";
  planCode: "demo" | "starter" | "growth" | "pro" | "license_2m" | "commission_30" | "commission_50" | "custom";
  seatsTotal: number;
  maxSchools: number;
  planStartedAt: string | null;
  planExpiresAt: string | null;
  demoExpiresAt: string;
  logoUrl: string | null;
  brandName: string | null;
  gatewayKeyId: string | null;
  priceStudents150: number | null;
  priceStudents400: number | null;
  priceStudents600: number | null;
};

export async function setPartnerSession(partnerId: string) {
  const jar = await cookies();
  jar.set(COOKIE, partnerId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function clearPartnerSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getPartnerSession(): Promise<PartnerSession | null> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (!id) return null;
  const { data, error } = await supabase
    .from("partners")
    .select(
      "id,name,company,email,phone,status,plan_code,seats_total,max_schools,plan_started_at,plan_expires_at,demo_expires_at,logo_url,brand_name,gateway_key_id,price_students_150,price_students_400,price_students_600"
    )
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    name: data.name,
    company: data.company,
    email: data.email,
    phone: data.phone,
    status: data.status,
    planCode: data.plan_code,
    seatsTotal: data.seats_total,
    maxSchools: data.max_schools,
    planStartedAt: data.plan_started_at ?? null,
    planExpiresAt: data.plan_expires_at ?? null,
    demoExpiresAt: data.demo_expires_at,
    logoUrl: data.logo_url ?? null,
    brandName: data.brand_name ?? null,
    gatewayKeyId: data.gateway_key_id ?? null,
    priceStudents150: data.price_students_150 ?? null,
    priceStudents400: data.price_students_400 ?? null,
    priceStudents600: data.price_students_600 ?? null,
  };
}

export async function requirePartner(): Promise<PartnerSession> {
  const p = await getPartnerSession();
  if (!p) throw new Error("PARTNER_UNAUTHENTICATED");
  if (p.status === "blocked") throw new Error("PARTNER_BLOCKED");
  return p;
}

export function isPartnerPlanActive(p: PartnerSession): boolean {
  if (p.planCode === "demo") return new Date(p.demoExpiresAt).getTime() > Date.now();
  return Boolean(p.planExpiresAt && new Date(p.planExpiresAt).getTime() > Date.now());
}
