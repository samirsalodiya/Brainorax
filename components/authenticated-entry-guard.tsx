import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { sessionHomePath } from "@/lib/session-routing";

export async function AuthenticatedEntryGuard({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  if (user) redirect(sessionHomePath(user.role));
  return children;
}
