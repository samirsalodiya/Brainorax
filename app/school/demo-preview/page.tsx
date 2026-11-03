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
    return <><SiteNav /><main className="mx-auto min-h-[65vh] max-w-3xl px-4 py-16"><section className="rounded-3xl border border-amber-300 bg-amber-50 p-8 text-center dark:border-amber-800 dark:bg-amber-950/30"><h1 className="text-2xl font-black">Institution demo ended</h1><p className="mt-3 text-sm leading-6">This 2-day preview is complete. Your preview answers were not saved and no result was generated. Contact Brainorax to discuss an annual institution plan.</p><a href="/school/dashboard" className="btn-primary mt-6 inline-flex px-5 py-3 text-sm font-bold">Back to workspace</a></section></main><SiteFooter /></>;
  }
  return <><SiteNav /><DemoAssessment asMain={false} questionCount={20} schoolPreview /><SiteFooter /></>;
}
