import { NextRequest, NextResponse } from "next/server";
import { withDb, id, iso } from "@/lib/db";
import { setSession } from "@/lib/session";
import { generateReferralCode, retryReferralCodeCollision } from "@/lib/referral";
import { hashSecret, verifySecret } from "@/lib/secret-hash";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email || "").toLowerCase();
  const password = String(body.password || "");
  const school = await withDb((db) => db.schools.find((s) => s.email.toLowerCase() === email && (s.password === password || verifySecret(password, s.passwordHash, s.passwordSalt)) && (s.status || "active") === "active"));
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
      const codes = new Set(db.users.map((x) => x.referralCode));
      u = {
        id: id(),
        name: school.principalName,
        phone: school.phone,
        classGrade: "-",
        email: school.email,
        role: "school",
        referralCode: generateReferralCode(school.principalName, codes),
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
  return NextResponse.json({ ok: true, school: { id: school.id, name: school.name, principalName: school.principalName } });
}
