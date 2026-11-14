"use client";

import { useState } from "react";
import Link from "next/link";
import { PARTNER_PLANS, PARTNER_TOPUP } from "@/lib/partner-plans";

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function Step({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="flex gap-4">
      <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-black flex-shrink-0 shadow-lg shadow-indigo-500/30">{n}</div>
      <div>
        <p className="font-bold text-slate-900 dark:text-white">{title}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

type FormData = {
  name: string; company: string; email: string; phone: string; city: string; state: string;
  pan: string; gst: string; expectedSchools: string; password: string; confirm: string;
};

export default function PartnerPage() {
  const [form, setForm] = useState<FormData>({ name: "", company: "", email: "", phone: "", city: "", state: "", pan: "", gst: "", expectedSchools: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/partner/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, expectedSchools: Number(form.expectedSchools) || null }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Registration failed."); return; }
      setSuccess(true);
    } catch { setError("Network error. Please retry."); }
    finally { setLoading(false); }
  }

  const inputCls = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";
  const labelCls = "block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 uppercase tracking-wide";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-100 dark:from-[#070b14] dark:via-[#0d1225] dark:to-[#070b14]">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-indigo-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] bg-violet-500/8 rounded-full blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-700">
            🤝 Brainorax Partner Program
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            Schools bechiye.<br />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Khud kamiye.</span>
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Brainorax Partner bankar apne region ke schools aur colleges ko career guidance ka best tool dijiye. Apni price, apna gateway, apna brand.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#apply" className="px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 transition-opacity">
              Partner Apply Karein →
            </a>
            <Link href="/partner/login" className="px-7 py-3.5 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 rounded-xl font-bold text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">
              Partner Login
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-10">Kaise kaam karta hai?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "1", title: "Seat Pool khareedein", desc: "Brainorax se wholesale par student seats ka yearly plan lein — Starter, Growth ya Pro." },
              { n: "2", title: "Schools banayein & bechein", desc: "Dashboard se school workspace banayein, apna Razorpay lagayein, apni price rakhe, apna logo lagayein." },
              { n: "3", title: "Commission kamayein", desc: "Aap school ko jitni price mein becho, baaki aapka profit. Brainorax sirf wholesale lega." },
            ].map((s) => (
              <div key={s.n} className="bg-white dark:bg-slate-800/60 rounded-2xl p-6 border border-slate-200 dark:border-slate-700/60 shadow-sm">
                <Step {...s} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="py-16 px-4 bg-white/50 dark:bg-slate-900/30" id="plans">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-2">Partner Plans (1 Saal)</h2>
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-10">Har school mein 20 teacher accounts free. Student seats aap apni marzi se baantein.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {PARTNER_PLANS.map((plan) => (
              <div key={plan.code} className={`relative rounded-2xl border p-6 flex flex-col gap-4 ${plan.highlight ? "border-indigo-500 bg-gradient-to-b from-indigo-50 to-white dark:from-indigo-900/20 dark:to-slate-800/60 shadow-xl shadow-indigo-500/10" : "border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/60"}`}>
                {plan.highlight && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-indigo-600 text-white text-[10px] font-black rounded-full tracking-widest uppercase">Most Popular</div>}
                <div>
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{plan.name}</p>
                  <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">₹{plan.amount.toLocaleString()}<span className="text-sm font-medium text-slate-500">/yr</span></p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">₹{(plan.amount / plan.seats).toFixed(1)} per student seat</p>
                </div>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 flex-1">
                  {[`${plan.seats.toLocaleString()} student seats`, `Max ${plan.maxSchools} schools`, "20 teachers per school", "Apna Razorpay gateway", "Apna logo & brand", "1 saal validity"].map((f) => (
                    <li key={f} className="flex items-center gap-2"><CheckIcon />{f}</li>
                  ))}
                </ul>
                <a href="#apply" className={`text-center py-2.5 rounded-xl text-sm font-bold transition-colors ${plan.highlight ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600"}`}>
                  Apply Karein
                </a>
              </div>
            ))}
          </div>
          {/* Topup card */}
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800/40 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{PARTNER_TOPUP.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{PARTNER_TOPUP.description}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-slate-900 dark:text-white">₹{PARTNER_TOPUP.amount.toLocaleString()}</p>
              <p className="text-xs text-slate-400">anytime, active plan required</p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo plan note */}
      <section className="py-10 px-4">
        <div className="mx-auto max-w-3xl bg-gradient-to-r from-cyan-50 to-indigo-50 dark:from-cyan-900/20 dark:to-indigo-900/20 rounded-2xl border border-cyan-200 dark:border-cyan-700/40 p-6 flex gap-4">
          <div className="text-3xl">🎁</div>
          <div>
            <p className="font-black text-slate-900 dark:text-white">48-Hour Free Demo — Included for All Partners</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Apply karte hi aapko ek <strong>48-hour demo account</strong> milega jisme aap 5 student aur 20 teacher ke saath system explore kar sakte hain. Baad mein apna plan purchase karke full access le sakte hain.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-4 bg-white/50 dark:bg-slate-900/30">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-10">Partner kyun banen?</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {[
              { icon: "💰", title: "Apni price rakho", desc: "School ko kitne mein becho — poori azaadi. Brainorax sirf wholesale lega." },
              { icon: "🏦", title: "Apna payment gateway", desc: "School se payment seedha aapke Razorpay account mein aayegi." },
              { icon: "🎨", title: "Apna logo & brand", desc: "School checkout aur dashboard par aapka logo aur brand name dikhega." },
              { icon: "📊", title: "Complete dashboard", desc: "Saare schools ka progress, seat usage, aur expiry ek jagah dekho." },
              { icon: "⚡", title: "48-hour demo school", desc: "School ko bechne se pehle demo dikhao — seedha dashboard se banao." },
              { icon: "🔒", title: "Secure & private", desc: "Aap sirf apne students ka data dekhoge. Baaki partners ka data secure." },
            ].map((b) => (
              <div key={b.title} className="flex gap-4 p-5 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <span className="text-2xl">{b.icon}</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white text-sm">{b.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Apply Form */}
      <section className="py-20 px-4" id="apply">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-2">Partner Apply Karein</h2>
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-8">
            Form submit karne par aapko 48-hour demo milega. Full plan baad mein dashboard se khareedein.<br />
            Pehle se partner hain?{" "}
            <Link href="/partner/login" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Login karein →</Link>
          </p>

          {success ? (
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/40 rounded-2xl p-8 text-center space-y-3">
              <div className="text-5xl">🎉</div>
              <h3 className="text-xl font-black text-emerald-800 dark:text-emerald-300">Application Submit Ho Gayi!</h3>
              <p className="text-emerald-700 dark:text-emerald-400 text-sm">
                Aapka partner account register ho gaya. Hum 24 ghante ke andar review karenge aur login details bhejenge.
              </p>
              <Link href="/partner/login" className="inline-block mt-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">
                Login Page
              </Link>
            </div>
          ) : (
            <form onSubmit={handleApply} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-8 space-y-5 shadow-sm">
              {error && <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>}

              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>Aapka Naam *</label><input className={inputCls} value={form.name} onChange={set("name")} placeholder="Ravi Sharma" required /></div>
                <div><label className={labelCls}>Company / Firm *</label><input className={inputCls} value={form.company} onChange={set("company")} placeholder="Sharma Education Pvt Ltd" required /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>Email *</label><input type="email" className={inputCls} value={form.email} onChange={set("email")} placeholder="ravi@sharma.com" required /></div>
                <div><label className={labelCls}>Phone (10 digits) *</label><input className={inputCls} value={form.phone} onChange={set("phone")} placeholder="9876543210" maxLength={10} required /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>City</label><input className={inputCls} value={form.city} onChange={set("city")} placeholder="Jaipur" /></div>
                <div><label className={labelCls}>State</label><input className={inputCls} value={form.state} onChange={set("state")} placeholder="Rajasthan" /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>PAN Number</label><input className={inputCls} value={form.pan} onChange={set("pan")} placeholder="ABCDE1234F" maxLength={10} /></div>
                <div><label className={labelCls}>GST Number (optional)</label><input className={inputCls} value={form.gst} onChange={set("gst")} placeholder="22ABCDE1234F1Z5" maxLength={15} /></div>
              </div>
              <div>
                <label className={labelCls}>Kitne Schools Expected? (approx)</label>
                <input type="number" className={inputCls} value={form.expectedSchools} onChange={set("expectedSchools")} placeholder="10" min={1} />
              </div>
              <hr className="border-slate-200 dark:border-slate-700" />
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>Password *</label><input type="password" className={inputCls} value={form.password} onChange={set("password")} placeholder="Min 8 characters" required minLength={8} /></div>
                <div><label className={labelCls}>Confirm Password *</label><input type="password" className={inputCls} value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" required minLength={8} /></div>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 transition-opacity disabled:opacity-60">
                {loading ? "Submitting…" : "Partner Apply Karein →"}
              </button>
              <p className="text-[11px] text-slate-400 text-center">
                By applying you agree to our{" "}
                <Link href="/terms" className="underline hover:text-indigo-500">Terms & Conditions</Link>{" "}and{" "}
                <Link href="/privacy" className="underline hover:text-indigo-500">Privacy Policy</Link>.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-white/50 dark:bg-slate-900/30">
        <div className="mx-auto max-w-2xl space-y-5">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-8">Aksar Pooche Jaane Wale Sawaal</h2>
          {[
            { q: "Partner banne ke baad paisa kab milega?", a: "School se payment seedha aapke Razorpay account mein aayegi — aapko wait nahi karna padega." },
            { q: "Minimum kitne schools bechne chahiye?", a: "Koi minimum nahi. Starter plan mein 10 schools tak, Growth mein 50, aur Pro mein 100 schools create kar sakte hain." },
            { q: "School ka demo kaise dikhayein?", a: "Dashboard se 48-hour demo school banayein aur school ko link dijiye. Woh directly try kar sakte hain." },
            { q: "Kya school ko pata chalega ki Brainorax hai?", a: "Student app aur reports par 'Powered by Brainorax' hoga. Checkout aur dashboard par aapka logo aur brand prominently dikhega." },
            { q: "Seats khatam ho jayein to?", a: "Top-up khareedein — ₹6,000 mein 500 extra seats, kisi bhi waqt." },
          ].map((f) => (
            <details key={f.q} className="group bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5 cursor-pointer">
              <summary className="font-bold text-slate-900 dark:text-white text-sm list-none flex items-center justify-between gap-2">
                {f.q}
                <span className="text-slate-400 group-open:rotate-180 transition-transform flex-shrink-0">▼</span>
              </summary>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="py-8 text-center text-xs text-slate-400">
        <Link href="/" className="hover:text-indigo-500">← Brainorax Home</Link>
        {" · "}
        <Link href="/partner/login" className="hover:text-indigo-500">Partner Login</Link>
        {" · "}
        <Link href="/contact" className="hover:text-indigo-500">Support</Link>
      </footer>
    </div>
  );
}
