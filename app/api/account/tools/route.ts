import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

type ActionItem = { key: string; title: string };

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function actionsFromReport(report: Record<string, unknown>): ActionItem[] {
  const trackActions = [
    asRecord(report.graduateProfile).nextActions,
    asRecord(report.jobSeekerProfile).nextActions,
    asRecord(report.workingProfessionalProfile).nextActions,
    asRecord(report.businessOwnerProfile).nextActions,
    asRecord(report.parentsProfile).nextActions,
  ].find((items): items is string[] => Array.isArray(items) && items.length > 0 && items.every((item) => typeof item === "string"));
  const source = trackActions ?? (Array.isArray(report.roadmap) ? report.roadmap.map(String) : []);
  const items = source.map((title, index) => ({ key: `report-${index + 1}`, title: String(title).trim() })).filter((item) => item.title);
  if (items.length) return items.slice(0, 5);
  return (Array.isArray(report.topCareers) ? report.topCareers : []).slice(0, 3).map((career, index) => ({
    key: `career-${index + 1}`,
    title: `Explore ${String(asRecord(career).title || "a suggested career")}: review its subjects, skills, and one beginner project.`,
  }));
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to continue." }, { status: 401 });

  if (request.nextUrl.searchParams.get("export") === "1") {
    const [profile, assessments, plan, guideWorksheets, preferences, support] = await Promise.all([
      supabase.from("users").select("id,name,phone,whatsapp,email,class_grade,school_name,city,role,marketing_consent,marketing_consent_at,partner_sharing_consent,partner_sharing_consent_at,created_at").eq("id", user.id).maybeSingle(),
      supabase.from("assessments").select("id,track,status,question_ids,answers,scores_json,report,created_at,completed_at").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("user_action_plan").select("action_key,title,explanation,completed,completed_at,created_at").eq("user_id", user.id),
      supabase.from("user_guidebook_worksheets").select("assessment_id,worksheet_kind,worksheet_data,created_at,updated_at").eq("user_id", user.id),
      supabase.from("user_preferences").select("dashboard_reminders,email_reminders,whatsapp_reminders,updated_at").eq("user_id", user.id).maybeSingle(),
      supabase.from("support_requests").select("ticket_code,category,subject,message,status,response,created_at,updated_at").eq("user_id", user.id).order("created_at", { ascending: false }),
    ]);
    const failed = [profile, assessments, plan, guideWorksheets, preferences, support].find((result) => result.error);
    if (failed) return NextResponse.json({ error: "Could not prepare your data export. Apply the account tools database migration and try again." }, { status: 503 });
    return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), profile: profile.data, assessments: assessments.data, actionPlan: plan.data, guidebookWorksheets: guideWorksheets.data, preferences: preferences.data, supportRequests: support.data }, null, 2), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": "attachment; filename=brainorax-account-data.json", "Cache-Control": "no-store" },
    });
  }

  const [assessmentResult, preferenceResult, supportResult] = await Promise.all([
    supabase.from("assessments").select("id,track,status,report").eq("user_id", user.id).eq("status", "completed").not("report", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("user_preferences").select("dashboard_reminders,email_reminders,whatsapp_reminders").eq("user_id", user.id).maybeSingle(),
    supabase.from("support_requests").select("id,ticket_code,category,subject,message,status,response,created_at,updated_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]);
  const error = [assessmentResult, preferenceResult, supportResult].find((result) => result.error)?.error;
  if (error) return NextResponse.json({ error: "Account tools database is not ready. Apply the supplied Supabase migration first." }, { status: 503 });

  const assessment = assessmentResult.data;
  const report = asRecord(assessment?.report);
  let items: Array<{ id: string; action_key: string; title: string; explanation: string; completed: boolean; completed_at: string | null }> = [];
  if (assessment) {
    const suggestions = actionsFromReport(report);
    if (suggestions.length) {
      const strength = Array.isArray(report.strengths) && typeof report.strengths[0] === "string" ? report.strengths[0] : undefined;
      const explanation = strength
        ? `This step is part of your assessment's suggested roadmap. Your result also highlights ${strength.toLowerCase()} as a strength to build on.`
        : "This step comes from the next actions in your assessment result. Use it as a practical starting point and adapt it to your situation.";
      const rows = suggestions.map((item) => ({ user_id: user.id, assessment_id: assessment.id, action_key: item.key, title: item.title, explanation }));
      const { error: seedError } = await supabase.from("user_action_plan").upsert(rows, { onConflict: "user_id,assessment_id,action_key", ignoreDuplicates: true });
      if (seedError) return NextResponse.json({ error: "Could not prepare your action plan. Please try again." }, { status: 503 });
      const { data, error: planError } = await supabase.from("user_action_plan").select("id,action_key,title,explanation,completed,completed_at").eq("user_id", user.id).eq("assessment_id", assessment.id).order("created_at");
      if (planError) return NextResponse.json({ error: "Could not load your action plan. Please try again." }, { status: 503 });
      items = data ?? [];
    }
  }

  return NextResponse.json({
    assessmentId: assessment?.id ?? null,
    actionPlan: items,
    preferences: preferenceResult.data ?? { dashboard_reminders: true, email_reminders: false, whatsapp_reminders: false },
    supportRequests: supportResult.data ?? [],
    consents: { marketing: Boolean(user.marketingConsent), partnerSharing: Boolean(user.partnerSharingConsent) },
  });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to continue." }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    const payload: unknown = await request.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Expected an object");
    body = payload as Record<string, unknown>;
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  if (body.action === "complete") {
    if (typeof body.id !== "string" || typeof body.completed !== "boolean") return NextResponse.json({ error: "Invalid action plan update." }, { status: 400 });
    const { data, error } = await supabase.from("user_action_plan").update({ completed: body.completed, completed_at: body.completed ? new Date().toISOString() : null }).eq("id", body.id).eq("user_id", user.id).select("id,completed,completed_at").maybeSingle();
    if (error || !data) return NextResponse.json({ error: "Could not update this action. Please try again." }, { status: 503 });
    return NextResponse.json({ item: data });
  }

  if (body.action === "preferences") {
    const dashboard = Boolean(body.dashboard_reminders);
    const currentPreferences = typeof body.email_reminders === "boolean"
      ? null
      : await supabase.from("user_preferences").select("email_reminders").eq("user_id", user.id).maybeSingle();
    if (currentPreferences?.error) return NextResponse.json({ error: "Could not load reminder preferences. Please try again." }, { status: 503 });
    const email = typeof body.email_reminders === "boolean" ? body.email_reminders : Boolean(currentPreferences?.data?.email_reminders);
    // WhatsApp delivery is deliberately disabled until the official API and template approval are configured.
    const { data, error } = await supabase.from("user_preferences").upsert({ user_id: user.id, dashboard_reminders: dashboard, email_reminders: email, whatsapp_reminders: false, updated_at: new Date().toISOString() }).select("dashboard_reminders,email_reminders,whatsapp_reminders").single();
    if (error) return NextResponse.json({ error: "Could not save reminder preferences. Please try again." }, { status: 503 });
    if (typeof body.marketing_consent === "boolean" || typeof body.partner_sharing_consent === "boolean") {
      if (body.partner_sharing_consent === true && !user.partnerSharingConsent) {
        return NextResponse.json({ error: "Partner sharing remains off until the specific partner, data, and purpose are disclosed." }, { status: 400 });
      }
      const now = new Date().toISOString();
      const update: Record<string, unknown> = {};
      if (typeof body.marketing_consent === "boolean") Object.assign(update, { marketing_consent: body.marketing_consent, marketing_consent_at: now, marketing_consent_version: "signup-consent-v1" });
      if (typeof body.partner_sharing_consent === "boolean") Object.assign(update, { partner_sharing_consent: body.partner_sharing_consent, partner_sharing_consent_at: now, partner_sharing_consent_version: "signup-consent-v1" });
      const { error: consentError } = await supabase.from("users").update(update).eq("id", user.id);
      if (consentError) return NextResponse.json({ error: "Reminder saved, but consent preferences could not be updated." }, { status: 503 });
    }
    return NextResponse.json({ preferences: data, consents: { marketing: typeof body.marketing_consent === "boolean" ? body.marketing_consent : user.marketingConsent, partnerSharing: typeof body.partner_sharing_consent === "boolean" ? body.partner_sharing_consent : user.partnerSharingConsent } });
  }

  if (body.action === "support" || body.action === "delete_request") {
    const subject = String(body.subject ?? (body.action === "delete_request" ? "Account deletion request" : "Support request")).trim().slice(0, 120);
    const message = String(body.message ?? (body.action === "delete_request" ? "I request deletion of my Brainorax account and associated personal data." : "")).trim().slice(0, 3000);
    if (!message || message.length < 8) return NextResponse.json({ error: "Please add a little more detail (at least 8 characters)." }, { status: 400 });
    const ticket = `BRX-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const category = body.action === "delete_request" ? "account_deletion" : String(body.category ?? "general").slice(0, 40);
    let schoolId: string | null = null; let partnerId: string | null = null;
    if (user.role === "student" && user.schoolId) {
      const { data: school, error: schoolError } = await supabase.from("schools").select("id,partner_id").eq("id", user.schoolId).maybeSingle();
      if (schoolError) return NextResponse.json({ error: "Could not link your support request to your school. Please try again." }, { status: 503 });
      schoolId = school?.id ?? user.schoolId; partnerId = school?.partner_id ?? null;
    }
    const { data, error } = await supabase.from("support_requests").insert({ id: randomUUID(), user_id: user.id, school_id: schoolId, partner_id: partnerId, ticket_code: ticket, category, subject, message }).select("id,ticket_code,category,subject,message,status,response,created_at,updated_at").single();
    if (error) return NextResponse.json({ error: "Could not submit your request. Please apply the account tools migration and try again." }, { status: 503 });
    return NextResponse.json({ request: data }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown account action." }, { status: 400 });
}

