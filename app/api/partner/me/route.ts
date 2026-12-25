import { NextResponse } from "next/server";
import { getPartnerSession } from "@/lib/partner-session";
import { supabase } from "@/lib/supabase";
import { decryptSchoolGatewaySecret } from "@/lib/school-gateway-crypto";

export async function GET() {
  const partner = await getPartnerSession();
  if (!partner) return NextResponse.json({ error: "Partner login required." }, { status: 401 });

  // Fetch school stats
  const [{ data: schools, error: schoolsError }, { data: schoolOrders, error: ordersError }, { data: commissions, error: commissionsError }, { data: planRequests, error: requestsError }] = await Promise.all([
    supabase.from("schools").select("id,name,status,demo_only,demo_expires_at,partner_student_seats,subscription_ends_at,seat_limit,logo_url,email,phone,principal_name,plan_code,institution_type").eq("partner_id", partner.id),
    supabase.from("partner_school_orders").select("order_id,school_id,seats,amount_paise,status,payment_id,created_at,paid_at").eq("partner_id", partner.id).order("created_at", { ascending: false }).limit(50),
    supabase.from("partner_commissions").select("school_order_id,commission_amount_paise,payout_due_at,status,payment_reference").eq("partner_id", partner.id),
    supabase.from("partner_school_plan_requests").select("id,school_id,plan_code,seats,status,request_expires_at,created_at,activation_code_encrypted").eq("partner_id", partner.id).in("status", ["requested", "funded", "checkout_pending"]).order("created_at", { ascending: false }),
  ]);
  if (schoolsError || ordersError || commissionsError || requestsError) return NextResponse.json({ error: "Could not load partner records." }, { status: 503 });

  const now = Date.now();
  const activeSchools = (schools || []).filter(
    (s) => !s.demo_only && s.partner_student_seats && (!s.subscription_ends_at || new Date(s.subscription_ends_at).getTime() > now)
  );
  const demoSchools = (schools || []).filter(
    (s) => s.demo_only && s.demo_expires_at && new Date(s.demo_expires_at).getTime() > now
  );
  const usedSeats = activeSchools.reduce((sum, s) => sum + (s.partner_student_seats || 0), 0);

  return NextResponse.json({
    partner,
    stats: {
      totalSchools: (schools || []).length,
      activeSchools: activeSchools.length,
      demoSchools: demoSchools.length,
      usedSeats,
      availableSeats: Math.max(0, partner.seatsTotal - usedSeats),
    },
    schools: (schools || []).map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      phone: s.phone,
      principalName: s.principal_name,
      status: s.status,
      demoOnly: s.demo_only,
      demoExpiresAt: s.demo_expires_at,
      planCode: s.plan_code,
      partnerStudentSeats: s.partner_student_seats,
      subscriptionEndsAt: s.subscription_ends_at,
      seatLimit: s.seat_limit,
      logoUrl: s.logo_url,
      institutionType: s.institution_type,
      planRequest: (planRequests || []).find((request) => request.school_id === s.id) ? (() => { const request = (planRequests || []).find((item) => item.school_id === s.id)!; let activationCode: string | null = null; try { activationCode = request.activation_code_encrypted ? decryptSchoolGatewaySecret(request.activation_code_encrypted) : null; } catch { activationCode = null; } return { id: request.id, planCode: request.plan_code, seats: request.seats, status: request.status, expiresAt: request.request_expires_at, activationCode }; })() : null,
    })),
    schoolSales: (schoolOrders || []).map((order) => ({
      orderId: order.order_id,
      schoolName: schools?.find((school) => school.id === order.school_id)?.name || "School",
      seats: order.seats,
      amountPaise: order.amount_paise,
      status: order.status,
      paymentId: order.payment_id,
      createdAt: order.created_at,
      paidAt: order.paid_at,
      commissionAmountPaise: commissions?.find((commission) => commission.school_order_id === order.order_id)?.commission_amount_paise || 0,
      payoutDueAt: commissions?.find((commission) => commission.school_order_id === order.order_id)?.payout_due_at || null,
      payoutStatus: commissions?.find((commission) => commission.school_order_id === order.order_id)?.status || null,
      payoutReference: commissions?.find((commission) => commission.school_order_id === order.order_id)?.payment_reference || null,
    })),
  });
}
