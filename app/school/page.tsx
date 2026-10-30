"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { api } from "@/lib/auth-client";

export default function SchoolLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/api/school/login", { method: "POST", body: JSON.stringify({ email, password }) });
      router.push("/school/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-[32px] bg-white p-8 shadow-xl">
        <Logo />
        <h1 className="mt-6 text-2xl font-extrabold">School Principal Login</h1>
        <p className="mt-1 text-sm text-violet-900/60">For active school and college accounts. <a className="font-bold text-indigo-600" href="/school/register">View School Plans and register</a></p>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-6 w-full rounded-2xl border border-violet-100 px-4 py-3" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-3 w-full rounded-2xl border border-violet-100 px-4 py-3" />
        <button disabled={loading} className="btn-primary mt-4 w-full py-3">
          {loading ? "Entering…" : "Enter school dashboard"}
        </button>
      </form>
    </div>
  );
}
