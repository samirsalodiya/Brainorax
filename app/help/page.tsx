import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { SchoolVideoGallery } from "@/components/school-video-gallery";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function StudentHelpPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "student") redirect("/school/member-login");

  return <AppShell name={user.name} role={user.role} schoolMember={Boolean(user.schoolId)}>
    <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:py-9">
      <section className="rounded-3xl border border-indigo-100 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950/80 sm:p-7">
        <p className="text-xs font-black uppercase tracking-[.16em] text-indigo-700 dark:text-cyan-300">Student Help</p>
        <h1 className="mt-2 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">Learn how to use Brainorax</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Watch these short videos to understand your dashboard, assessment and learning tools.</p>
      </section>
      <SchoolVideoGallery />
    </main>
  </AppShell>;
}
