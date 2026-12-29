import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getPartnerSession } from "@/lib/partner-session";

export default async function PartnerLoginLayout({ children }: { children: ReactNode }) {
  if (await getPartnerSession()) redirect("/partner/dashboard");
  return children;
}
