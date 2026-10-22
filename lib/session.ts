import { cookies } from "next/headers";
import { supabase } from "./supabase";
import type { User } from "./types";

const COOKIE = "aptora_session";

export async function setSession(userId: string) {
  const jar = await cookies();
  jar.set(COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    // Keep the user signed in across browser restarts until they explicitly log out.
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSessionUser(): Promise<User | null> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (!id) return null;
  const { data, error } = await supabase.from("users").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    name: data.name,
    phone: data.phone,
    whatsapp: data.whatsapp ?? undefined,
    classGrade: data.class_grade,
    email: data.email ?? undefined,
    marketingConsent: Boolean(data.marketing_consent),
    marketingConsentAt: data.marketing_consent_at ?? undefined,
    marketingConsentVersion: data.marketing_consent_version ?? undefined,
    partnerSharingConsent: Boolean(data.partner_sharing_consent),
    partnerSharingConsentAt: data.partner_sharing_consent_at ?? undefined,
    partnerSharingConsentVersion: data.partner_sharing_consent_version ?? undefined,
    schoolName: data.school_name ?? undefined,
    city: data.city ?? undefined,
    role: data.role,
    referralCode: data.referral_code ?? "",
    referredByCode: data.referred_by_code ?? undefined,
    walletBalance: Number(data.wallet_balance ?? 0),
    referralCount: Number(data.referral_count ?? 0),
    pendingReferrals: Number(data.pending_referrals ?? 0),
    deviceId: data.device_id ?? undefined,
    trustedDevices: data.trusted_devices ?? [],
    ip: data.ip ?? undefined,
    schoolId: data.school_id ?? undefined,
    createdAt: data.created_at,
  };
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}
