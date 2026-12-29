export function sessionHomePath(role: string): string {
  if (role === "admin") return "/admin";
  if (role === "school" || role === "teacher") return "/school/dashboard";
  if (role === "partner") return "/partner/dashboard";
  return "/dashboard";
}

export function safeSessionNext(value: string | string[] | undefined): string | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//") || candidate.includes("\\")) return null;
  if (candidate === "/login" || candidate === "/signup") return null;
  return candidate;
}
