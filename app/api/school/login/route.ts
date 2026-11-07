import { NextRequest, NextResponse } from "next/server";
import { withDb, id, iso } from "@/lib/db";
import { setSession } from "@/lib/session";
import { retryReferralCodeCollision } from "@/lib/referral";
import { hashSecret, verifySecret } from "@/lib/secret-hash";
import { schoolPlanGraceEndsAt } from "@/lib/school-access";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email || "").toLowerCase();
  const password = String(body.password || "");
  const school = await withDb((db) => db.schools.find((s) => {
    if (s.email.toLowerCase() !== email || !(s.password === password || verifySecret(password, s.passwordHash, s.passwordSalt))) return false;
    // Principals retain billing access after a demo or paid term expires.
    if (s.demoOnly || (["paid", "pending", "complimentary"].includes(s.paymentStatus || "") && s.subscriptionEndsAt && new Date(s.subscriptionEndsAt).getTime() <= Date.now())) return true;
    return (s.status || "active") === "active";
  }));
  if (!school) {
    return NextResponse.json({ error: "Invalid school credentials" }, { status: 401 });
  }
  if (school.password) {
    const migrated = hashSecret(password);
    await withDb((db) => {
      const legacy = db.schools.find((item) => item.id === school.id);
      if (legacy?.password === password) {
        legacy.password = "";
        legacy.passwordHash = migrated.hash;
        legacy.passwordSalt = migrated.salt;
      }
    });
  }
  const principal = await retryReferralCodeCollision(() => withDb((db) => {
    let u = db.users.find((x) => x.role === "school" && x.schoolId === school.id);
    if (!u) {
      u = {
        id: id(),
        name: school.principalName,
        phone: school.phone,
        classGrade: "-",
        email: school.email,
        role: "school",
        referralCode: "",
        walletBalance: 0,
        referralCount: 0,
        pendingReferrals: 0,
        schoolId: school.id,
        createdAt: iso(),
      };
      db.users.push(u);
    }
    return u;
  }));
  await setSession(principal.id);
  const demoExpired = Boolean(school.demoOnly && ((school.status || "active") !== "active" || !school.demoExpiresAt || new Date(school.demoExpiresAt).getTime() <= Date.now()));
  const graceEndsAt = schoolPlanGraceEndsAt(school.subscriptionEndsAt);
  const subscriptionExpired = Boolean(["paid", "pending", "complimentary"].includes(school.paymentStatus || "") && school.subscriptionEndsAt && graceEndsAt !== null && graceEndsAt <= Date.now());
  return NextResponse.json({ ok: true, redirect: demoExpired || subscriptionExpired ? "/school/upgrade" : "/school/dashboard", school: { id: school.id, name: school.name, principalName: school.principalName } });
}
