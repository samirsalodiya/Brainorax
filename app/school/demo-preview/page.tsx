import { redirect } from "next/navigation";
import { DemoAssessment } from "@/components/demo-assessment";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { getSessionUser } from "@/lib/session";
import { supabase } from "@/lib/supabase";

function isExpired(expiresAt: string | null) {
  return !expiresAt || new Date(expiresAt).getTime() <= Date.now();
}

export default async function SchoolDemoPreviewPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "student" || !user.schoolId) redirect("/school");
  const { data: school } = await supabase.from("schools").select("demo_only,demo_expires_at,status").eq("id", user.schoolId).maybeSingle();
  if (!school?.demo_only || school.status !== "active") redirect("/school/dashboard");
  if (isExpired(school.demo_expires_at)) {
    return <><SiteNav /><main className="mx-auto min-h-[65vh] max-w-3xl px-4 py-16"><section className="rounded-3xl border border-amber-300 bg-amber-50 p-8 text-center dark:border-amber-800 dark:bg-amber-950/30"><h1 className="text-2xl font-black">Institution demo ended</h1><p className="mt-3 text-sm leading-6">This 48-hour preview is complete. Preview answers were not saved and no result was generated. Ask your principal to sign in and upgrade the same institution workspace.</p><a href="/school" className="btn-primary mt-6 inline-flex px-5 py-3 text-sm font-bold">Principal sign in</a></section></main><SiteFooter /></>;
  }
  return <><SiteNav /><nav aria-label="Student pages" className="mx-auto flex max-w-4xl flex-wrap gap-2 px-3 pt-3 sm:px-5"><a href="/dashboard" className="rounded-full border border-indigo-200 bg-white/80 px-4 py-2 text-xs font-bold text-indigo-700">Dashboard</a><a href="/dashboard/habits" className="rounded-full border border-indigo-200 bg-white/80 px-4 py-2 text-xs font-bold text-indigo-700">Habit Tracker</a><a href="/weekly-challenge" className="rounded-full border border-indigo-200 bg-white/80 px-4 py-2 text-xs font-bold text-indigo-700">Weekly Challenge</a></nav><DemoAssessment asMain={false} questionCount={20} schoolPreview /><SiteFooter /></>;
}
