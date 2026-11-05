import { withDb, id, iso } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { schoolSubscriptionEnd } from "@/lib/b2b-plans";

/**
 * Activate the school row for a provider-verified Razorpay capture, then make
 * sure its principal account exists. Both browser verification and the signed
 * webhook use this path so a closed checkout tab can still finish activation.
 */
export async function activateSchoolPayment(schoolId: string, orderId: string, paymentId: string) {
  const { data: school, error: schoolError } = await supabase
    .from("schools")
    .select("*")
    .eq("id", schoolId)
    .maybeSingle();

  if (schoolError || !school || school.payment_order_id !== orderId) {
    throw new Error("School checkout details did not match the captured order.");
  }

  if (school.payment_status === "paid") {
    if (school.payment_reference !== paymentId) {
      throw new Error("This workspace is already active against a different payment.");
    }
  } else if (school.payment_status !== "pending") {
    throw new Error("This school order is not awaiting payment.");
  } else {
    const paidDate = new Date();
    const paidAt = paidDate.toISOString();
    const endsAt = schoolSubscriptionEnd(paidDate).toISOString();
    const { data: activated, error: activationError } = await supabase
      .from("schools")
      .update({
        status: "active",
        payment_status: "paid",
        payment_reference: paymentId,
        demo_only: false,
        demo_expires_at: null,
        subscription_started_at: paidAt,
        subscription_ends_at: endsAt,
      })
      .eq("id", schoolId)
      .eq("payment_order_id", orderId)
      .eq("payment_status", "pending")
      .select("id")
      .maybeSingle();

    if (activationError || !activated) {
      // A parallel callback/webhook may have won. Accept only the same payment.
      const { data: latest, error: latestError } = await supabase
        .from("schools")
        .select("payment_status,payment_reference")
        .eq("id", schoolId)
        .maybeSingle();
      if (latestError || latest?.payment_status !== "paid" || latest.payment_reference !== paymentId) {
        throw new Error("Payment was confirmed, but workspace activation needs a retry.");
      }
    }
  }

  const principal = await withDb((db) => {
    let user = db.users.find((item) => item.role === "school" && item.schoolId === schoolId);
    if (!user) {
      const phoneOwner = db.users.find((item) => item.phone === String(school.phone));
      if (phoneOwner) throw new Error("This principal phone is already linked to another Brainorax account. Contact support.");
      user = {
        id: id(), name: school.principal_name || school.name, phone: school.phone,
        whatsapp: school.phone, classGrade: "-", email: school.email, role: "school",
        referralCode: "", walletBalance: 0, referralCount: 0, pendingReferrals: 0,
        schoolId, createdAt: iso(),
      };
      db.users.push(user);
    }
    return user;
  });

  return principal;
}
