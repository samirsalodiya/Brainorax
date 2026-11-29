import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Online student payments are disabled for school accounts. Contact your school to pay offline and receive your login receipt." }, { status: 410 });
}
