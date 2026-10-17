import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Unverified payments are disabled. Please use the secure Razorpay checkout." },
    { status: 410 },
  );
}
