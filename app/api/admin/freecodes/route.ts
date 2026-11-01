import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import type { FreeCode, FreeCodeKind } from "@/lib/types";

// ── Generate random 6-char alphanumeric code ──────────────────────────────
function makeCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

// ── GET /api/admin/freecodes → list all codes ─────────────────────────────
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const codes = await withDb((db) => {
    if (!db.freeCodes) db.freeCodes = [];
    return [...db.freeCodes].reverse();
  });
  return NextResponse.json({ codes });
}

// ── POST /api/admin/freecodes → create a new free code ───────────────────
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const codeType = body.codeType === "discount" ? "discount" : "free";
  const kind: FreeCodeKind = body.kind || "combo";
  if (!["assessment", "combo", "guide"].includes(kind)) {
    return NextResponse.json({ error: "Invalid product" }, { status: 400 });
  }
  const label = String(body.label || (codeType === "discount" ? "Social campaign coupon" : "Free Access Code")).slice(0, 120);
  const expiryDate = typeof body.expiresAt === "string" && body.expiresAt ? new Date(body.expiresAt) : undefined;
  if (body.expiresAt && (!expiryDate || !Number.isFinite(expiryDate.getTime()) || expiryDate.getTime() <= Date.now())) {
    return NextResponse.json({ error: "Expiry must be a future date and time." }, { status: 400 });
  }
  const expiresAt = expiryDate?.toISOString();
  const discountPercent = Number(body.discountPercent);
  if (codeType === "discount" && ![40, 50].includes(discountPercent)) {
    return NextResponse.json({ error: "Choose a 40% or 50% coupon." }, { status: 400 });
  }

  // Generate unique code
  const code = await withDb((db) => {
    if (!db.freeCodes) db.freeCodes = [];
    let c = makeCode();
    // Ensure uniqueness
    while (db.freeCodes.some((fc) => fc.code === c)) {
      c = makeCode();
    }
    const newCode: FreeCode = {
      id: id(),
      code: c,
      kind,
      label,
      createdAt: iso(),
      expiresAt,
      codeType,
      discountPercent: codeType === "discount" ? discountPercent as 40 | 50 : undefined,
      isActive: true,
    };
    db.freeCodes.push(newCode);
    return c;
  });

  return NextResponse.json({ ok: true, code });
}

// Toggle a campaign coupon without deleting its audit/history row.
export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || "").trim().toUpperCase();
  if (!code || typeof body.isActive !== "boolean") {
    return NextResponse.json({ error: "Code and active status are required." }, { status: 400 });
  }
  const updated = await withDb((db) => {
    const record = db.freeCodes.find((item) => item.code === code && item.codeType === "discount");
    if (!record) return false;
    record.isActive = body.isActive;
    return true;
  });
  if (!updated) return NextResponse.json({ error: "Discount coupon not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

// ── DELETE /api/admin/freecodes?code=XXX → delete a code ─────────────────
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const code = req.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.json({ error: "code required" }, { status: 400 });

  await withDb((db) => {
    if (!db.freeCodes) db.freeCodes = [];
    db.freeCodes = db.freeCodes.filter((fc) => fc.code !== code);
  });

  return NextResponse.json({ ok: true });
}
