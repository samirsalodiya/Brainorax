import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { AccountSettings } from "@/components/account-settings";
import { TwoFactorSettings } from "@/components/two-factor-settings";
import { getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function AccountSettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/account/settings");
  if (user.role === "admin") redirect("/admin");
  if (user.role === "school") redirect("/school/dashboard");

  return (
    <AppShell name={user.name} role={user.role} schoolMember={Boolean(user.schoolId)}>
      <div className="mb-5">
        <Link href="/dashboard" className="text-sm font-bold text-indigo-600 hover:underline dark:text-cyan-400">← Back to dashboard</Link>
        <h1 className="mt-3 text-3xl font-black font-heading text-slate-900 dark:text-white">Account settings</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Manage your privacy preferences, account data, and security.</p>
      </div>
      <div className="space-y-5">
        <TwoFactorSettings />
        <AccountSettings />
      </div>
    </AppShell>
  );
}
