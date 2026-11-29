import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Online student payments are disabled for school accounts. Contact your school for offline payment support." }, { status: 410 });
}
