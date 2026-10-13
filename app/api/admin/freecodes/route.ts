import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { withDb, id, iso } from "@/lib/db";
import type { FreeCodeKind } from "@/lib/types";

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
  const kind: FreeCodeKind = body.kind || "combo";
  const label: string = body.label || "Free Access Code";
  const expiresAt: string | undefined = body.expiresAt;

  // Generate unique code
  const code = await withDb((db) => {
    if (!db.freeCodes) db.freeCodes = [];
    let c = makeCode();
    // Ensure uniqueness
    while (db.freeCodes.some((fc) => fc.code === c)) {
      c = makeCode();
    }
    const newCode = {
      id: id(),
      code: c,
      kind,
      label,
      createdAt: iso(),
      expiresAt,
    };
    db.freeCodes.push(newCode);
    return c;
  });

  return NextResponse.json({ ok: true, code });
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
