import type { ReactNode } from "react";
import { AuthenticatedEntryGuard } from "@/components/authenticated-entry-guard";

export default function TenantSchoolJoinLayout({ children }: { children: ReactNode }) {
  return <AuthenticatedEntryGuard>{children}</AuthenticatedEntryGuard>;
}
