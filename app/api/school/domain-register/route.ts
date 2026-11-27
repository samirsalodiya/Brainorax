import { NextResponse } from "next/server";

function invitationRequired() {
  return NextResponse.json({ error: "Student registration is available only through an invitation link created by the school." }, { status: 410 });
}

export async function GET() {
  return invitationRequired();
}

export async function POST() {
  return invitationRequired();
}
