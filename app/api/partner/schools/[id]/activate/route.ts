import { NextRequest, NextResponse } from "next/server";
import { requirePartner } from "@/lib/partner-session";

// POST /api/partner/schools/[id]/activate
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { await requirePartner(); }
  catch { return NextResponse.json({ error: "Partner login required." }, { status: 401 }); }
  await params;
  await request.json().catch(() => ({}));
  return NextResponse.json({ error: "School plans must be purchased through the partner checkout so the payment is recorded." }, { status: 409 });
}
