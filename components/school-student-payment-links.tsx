"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/auth-client";

type StudentAccess = {
  required: boolean;
  paid?: boolean;
  amountPaise?: number;
  paymentMethod?: "razorpay" | "offline" | "both";
};

export function SchoolStudentPaymentLinks({ schoolMember }: { schoolMember: boolean }) {
  const [access, setAccess] = useState<StudentAccess | null>(null);

  useEffect(() => {
    if (schoolMember) api<StudentAccess>("/api/school/student-access").then(setAccess).catch(() => setAccess(null));
  }, [schoolMember]);

  if (!schoolMember || !access?.required || access.paid) return null;
  const onlineEnabled = access.paymentMethod !== "offline";
  const offlineEnabled = access.paymentMethod !== "razorpay";

  return <section className="mt-6 rounded-3xl border border-amber-200 bg-white p-5 shadow-lg dark:border-amber-900 dark:bg-slate-950 sm:p-6">
    <p className="text-xs font-black uppercase tracking-[.16em] text-amber-700 dark:text-amber-300">School access payment</p>
    <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Choose your payment method</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">School access fee: ₹{((access.amountPaise || 0) / 100).toLocaleString("en-IN")}</p></div>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {onlineEnabled ? <Link href="/school/student-payment?method=online" className="rounded-2xl bg-indigo-600 p-4 text-white shadow-sm transition hover:bg-indigo-700">
        <span className="block text-sm font-extrabold">Pay online</span><span className="mt-1 block text-xs leading-5 text-indigo-100">Pay securely through your school’s online payment gateway.</span><span className="mt-3 inline-flex rounded-full bg-white px-4 py-2 text-xs font-extrabold text-indigo-700">Continue to online payment →</span>
      </Link> : null}
      {offlineEnabled ? <Link href="/school/student-payment?method=offline" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 transition hover:border-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
        <span className="block text-sm font-extrabold">Pay offline</span><span className="mt-1 block text-xs leading-5 text-emerald-800 dark:text-emerald-200">Pay your school directly, then enter the one-time code from your receipt.</span><span className="mt-3 inline-flex rounded-full bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white">Enter offline code →</span>
      </Link> : null}
    </div>
  </section>;
}
