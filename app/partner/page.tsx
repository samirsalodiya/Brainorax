"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PARTNER_PLANS } from "@/lib/partner-plans";
import { getInstitutionPlanTaxAmount, SCHOOL_PLANS } from "@/lib/b2b-plans";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

type Lang = "en" | "hinglish" | "hi";
const LANG_KEY = "brainorax-partner-lang";

const T = {
  en: {
    badge: "🤝 Brainorax Partner Program",
    h1a: "Sell to schools.", h1b: "Earn on your terms.",
    sub: "Choose ₹3,000/month for 30% commission or ₹5,000/month for 50%. Brainorax collects school-plan payments and tracks partner payouts.",
    apply: "Apply as Partner →", login: "Partner Login",
    howTitle: "How does it work?",
    steps: [
      { n: "1", title: "Subscribe monthly", desc: "Choose the monthly plan that matches your preferred commission rate." },
      { n: "2", title: "Sell school plans", desc: "Use Brainorax checkout for annual school plans. There is no school sales quota." },
      { n: "3", title: "Receive commission", desc: "Earn the commission rate shown on your plan, calculated before GST. Payout is due after three full working days." },
    ],
    plansTitle: "Choose your monthly partner plan",
    plansSub: "School subscription payments are collected by Brainorax. Custom gateway and pricing are available by custom agreement.",
    popular: "Most Popular", perSeat: "per student seat", yr: "/yr",
    feat: (percent: number) => [`${percent}% commission on school plan price before GST`, "No school sales quota", "Brainorax collects payments", "Payout after three full working days"],
    applyShort: "Apply Now", topupNote: "",
    demoTitle: "48-Hour Free Demo — Included for All Partners",
    demoText: "As soon as you apply you get a 48-hour demo account to explore the system with 5 students and 20 teachers. Purchase a plan later for full access.",
    whyTitle: "Why become a partner?",
    benefits: [
      { icon: "💰", title: "Choose your commission", desc: "Pick 30% or 50%; commission is calculated on the plan price before GST." },
      { icon: "🏦", title: "Reliable payment flow", desc: "School payments go directly to Brainorax; your commission is tracked for payout." },
      { icon: "🎨", title: "Your logo & brand", desc: "Your logo and brand name appear on school checkout and dashboard." },
      { icon: "📊", title: "Complete dashboard", desc: "Track all schools' progress, seat usage and expiry in one place." },
      { icon: "⚡", title: "48-hour demo school", desc: "Show schools a demo before selling — create it right from the dashboard." },
      { icon: "🔒", title: "Secure & private", desc: "You only see your own schools' data. Other partners' data stays secure." },
    ],
    formTitle: "Apply as Partner",
    formSub: "You'll get a 48-hour demo on submission. Buy a full plan later from the dashboard.",
    already: "Already a partner?", loginLink: "Login →",
    okTitle: "Application Submitted!",
    okText: "Your partner account is registered. We'll review within 24 hours and send your login details.",
    loginPage: "Login Page",
    f: { name: "Your Name *", company: "Company / Firm *", email: "Email *", phone: "Phone (10 digits) *", city: "City", state: "State", pan: "PAN Number", gst: "GST Number (optional)", schools: "Expected Schools (approx)", pass: "Password *", confirm: "Confirm Password *", passPh: "Min 8 characters", confirmPh: "Repeat password" },
    submitting: "Submitting…", agree: "By applying you agree to our", terms: "Terms & Conditions", and: "and", privacy: "Privacy Policy",
    errMatch: "Passwords do not match.", errFail: "Registration failed.", errNet: "Network error. Please retry.",
    faqTitle: "Frequently Asked Questions",
    faq: [
      { q: "When do I receive commission?", a: "Brainorax pays your tracked commission after three full working days (due the next working day)." },
      { q: "Is there a minimum number of schools?", a: "There is no minimum or monthly school-sales quota." },
      { q: "How do I demo to a school?", a: "Create a 48-hour demo school from your dashboard and share the link." },
      { q: "Will the school know about Brainorax?", a: "Student app and reports show 'Powered by Brainorax'. Your logo and brand appear prominently on checkout and dashboard." },
      { q: "Can I use my own gateway and prices?", a: "Yes. Apply for a custom partnership with separately agreed gateway, pricing and settlement terms." },
    ],
  },
  hinglish: {
    badge: "🤝 Brainorax Partner Program",
    h1a: "Schools bechiye.", h1b: "Khud kamaiye.",
    sub: "₹3,000/month mein 30% commission ya ₹5,000/month mein 50% commission chunein. School payment Brainorax collect karega aur payout track hoga.",
    apply: "Partner Apply Karein →", login: "Partner Login",
    howTitle: "Kaise kaam karta hai?",
    steps: [
      { n: "1", title: "Monthly plan lein", desc: "Apne commission rate ke hisaab se monthly plan chunein." },
      { n: "2", title: "School plans bechein", desc: "Annual school plan Brainorax checkout se bechein. Sales ki koi monthly limit nahi." },
      { n: "3", title: "Commission paayein", desc: "Aapke plan ka commission rate GST se pehle plan price par calculate hoga; payout 3 poore working days baad due hoga." },
    ],
    plansTitle: "Apna monthly partner plan chunein",
    plansSub: "School plan ka payment Brainorax collect karega. Apna gateway aur price custom agreement ke through mil sakta hai.",
    popular: "Most Popular", perSeat: "per student seat", yr: "/saal",
    feat: (percent: number) => [`GST se pehle school plan price par ${percent}% commission`, "Monthly school-sale limit nahi", "Payment Brainorax collect karega", "3 poore working days baad payout due hoga"],
    applyShort: "Apply Karein", topupNote: "",
    demoTitle: "48-Hour Free Demo — Sabhi Partners ke liye",
    demoText: "Apply karte hi aapko 48-hour demo account milega jisme 5 students aur 20 teachers ke saath system explore kar sakte hain. Baad mein plan khareed kar full access lein.",
    whyTitle: "Partner kyun banein?",
    benefits: [
      { icon: "💰", title: "Commission plan chunein", desc: "30% ya 50% commission chunein; yeh GST se pehle plan price par calculate hota hai." },
      { icon: "🏦", title: "Payment ka clear flow", desc: "School ka payment Brainorax ko aayega; aapka commission payout ke liye track hoga." },
      { icon: "🎨", title: "Apna logo & brand", desc: "School checkout aur dashboard par aapka logo aur brand dikhega." },
      { icon: "📊", title: "Complete dashboard", desc: "Saare schools ka progress, seat usage aur expiry ek jagah dekhein." },
      { icon: "⚡", title: "48-hour demo school", desc: "Bechne se pehle school ko demo dikhayein — dashboard se banayein." },
      { icon: "🔒", title: "Secure & private", desc: "Aap sirf apne schools ka data dekhenge. Baaki partners ka data secure." },
    ],
    formTitle: "Partner Apply Karein",
    formSub: "Submit karne par 48-hour demo milega. Full plan baad mein dashboard se khareedein.",
    already: "Pehle se partner hain?", loginLink: "Login karein →",
    okTitle: "Application Submit Ho Gayi!",
    okText: "Aapka partner account register ho gaya. Hum 24 ghante mein review karke login details bhejenge.",
    loginPage: "Login Page",
    f: { name: "Aapka Naam *", company: "Company / Firm *", email: "Email *", phone: "Phone (10 digits) *", city: "Shehar", state: "Rajya", pan: "PAN Number", gst: "GST Number (optional)", schools: "Kitne Schools Expected? (approx)", pass: "Password *", confirm: "Password Dobara *", passPh: "Kam se kam 8 characters", confirmPh: "Password dobara likhein" },
    submitting: "Submit ho raha hai…", agree: "Apply karke aap hamari", terms: "Terms & Conditions", and: "aur", privacy: "Privacy Policy",
    errMatch: "Passwords match nahi kar rahe.", errFail: "Registration fail ho gaya.", errNet: "Network error. Dobara try karein.",
    faqTitle: "Aksar Pooche Jaane Wale Sawaal",
    faq: [
      { q: "School ka payment kahan aayega?", a: "School payment Brainorax ke gateway mein collect hoga; aapka 50% commission alag track hoga." },
      { q: "Commission kab milega?", a: "Brainorax tracked commission 3 poore working days ke baad, agle working day par pay karega." },
      { q: "Kya apna gateway aur price use kar sakte hain?", a: "Haan, custom partnership ke liye apply karein. Gateway, price aur settlement terms alag se decide honge." },
      { q: "School ko demo kaise dikhayein?", a: "Dashboard se 48-hour demo school banayein aur link share karein." },
      { q: "Kya school ko Brainorax ka pata chalega?", a: "Student app aur reports par 'Powered by Brainorax' hoga. Checkout aur dashboard par aapka logo prominently dikhega." },
      { q: "Apna gateway aur price use kar sakte hain?", a: "Haan, custom partnership mein gateway, pricing aur payout terms alag se decide honge." },
    ],
  },
  hi: {
    badge: "🤝 ब्रेनोरैक्स पार्टनर प्रोग्राम",
    h1a: "स्कूलों को बेचिए।", h1b: "खुद कमाइए।",
    sub: "ब्रेनोरैक्स पार्टनर बनकर अपने क्षेत्र के स्कूलों और कॉलेजों को सबसे बेहतरीन करियर गाइडेंस टूल दीजिए। अपनी कीमत, अपना गेटवे, अपना ब्रांड।",
    apply: "पार्टनर के लिए आवेदन करें →", login: "पार्टनर लॉगिन",
    howTitle: "यह कैसे काम करता है?",
    steps: [
      { n: "1", title: "मासिक प्लान लें", desc: "अपनी पसंद की कमीशन दर के अनुसार मासिक प्लान चुनें।" },
      { n: "2", title: "स्कूल प्लान बेचें", desc: "सालाना स्कूल प्लान Brainorax checkout से बेचें। बिक्री की कोई मासिक सीमा नहीं है।" },
      { n: "3", title: "कमीशन पाएं", desc: "आपके प्लान की कमीशन दर GST से पहले की स्कूल प्लान कीमत पर लागू होगी। payout तीन पूरे कार्यदिवस बाद देय होगा।" },
    ],
    plansTitle: "अपना मासिक पार्टनर प्लान चुनें",
    plansSub: "स्कूल प्लान का भुगतान Brainorax लेगा। अपने gateway और कीमतों के लिए custom agreement उपलब्ध है।",
    popular: "सबसे लोकप्रिय", perSeat: "प्रति स्टूडेंट सीट", yr: "/वर्ष",
    feat: (percent: number) => [`GST से पहले स्कूल प्लान कीमत पर ${percent}% कमीशन`, "स्कूल बिक्री की कोई मासिक सीमा नहीं", "भुगतान Brainorax लेगा", "तीन पूरे कार्यदिवस बाद payout देय होगा"],
    applyShort: "आवेदन करें", topupNote: "कभी भी, सक्रिय प्लान आवश्यक",
    demoTitle: "48 घंटे का मुफ्त डेमो — सभी पार्टनर्स के लिए",
    demoText: "आवेदन करते ही आपको 48 घंटे का डेमो अकाउंट मिलेगा, जिसमें 5 स्टूडेंट और 20 टीचर के साथ सिस्टम देख सकते हैं। बाद में प्लान खरीदकर पूरा एक्सेस लें।",
    whyTitle: "पार्टनर क्यों बनें?",
    benefits: [
      { icon: "💰", title: "कमीशन प्लान चुनें", desc: "30% या 50% कमीशन चुनें; यह GST से पहले की प्लान कीमत पर लागू होगा।" },
      { icon: "🏦", title: "साफ भुगतान व्यवस्था", desc: "स्कूल का भुगतान Brainorax लेगा और आपका कमीशन payout के लिए दर्ज होगा।" },
      { icon: "🎨", title: "अपना लोगो और ब्रांड", desc: "स्कूल चेकआउट और डैशबोर्ड पर आपका लोगो और ब्रांड दिखेगा।" },
      { icon: "📊", title: "संपूर्ण डैशबोर्ड", desc: "सभी स्कूलों की प्रगति, सीट उपयोग और समाप्ति एक जगह देखें।" },
      { icon: "⚡", title: "48 घंटे का डेमो स्कूल", desc: "बेचने से पहले स्कूल को डेमो दिखाएं — डैशबोर्ड से बनाएं।" },
      { icon: "🔒", title: "सुरक्षित और निजी", desc: "आप केवल अपने स्कूलों का डेटा देखेंगे। अन्य पार्टनर्स का डेटा सुरक्षित है।" },
    ],
    formTitle: "पार्टनर के लिए आवेदन करें",
    formSub: "सबमिट करने पर 48 घंटे का डेमो मिलेगा। पूरा प्लान बाद में डैशबोर्ड से खरीदें।",
    already: "पहले से पार्टनर हैं?", loginLink: "लॉगिन करें →",
    okTitle: "आवेदन सबमिट हो गया!",
    okText: "आपका पार्टनर अकाउंट रजिस्टर हो गया है। हम 24 घंटे में समीक्षा करके लॉगिन विवरण भेजेंगे।",
    loginPage: "लॉगिन पेज",
    f: { name: "आपका नाम *", company: "कंपनी / फर्म *", email: "ईमेल *", phone: "फ़ोन (10 अंक) *", city: "शहर", state: "राज्य", pan: "PAN नंबर", gst: "GST नंबर (वैकल्पिक)", schools: "अनुमानित स्कूलों की संख्या", pass: "पासवर्ड *", confirm: "पासवर्ड की पुष्टि करें *", passPh: "कम से कम 8 अक्षर", confirmPh: "पासवर्ड दोबारा लिखें" },
    submitting: "सबमिट हो रहा है…", agree: "आवेदन करके आप हमारी", terms: "नियम और शर्तें", and: "और", privacy: "गोपनीयता नीति",
    errMatch: "पासवर्ड मेल नहीं खा रहे।", errFail: "रजिस्ट्रेशन विफल रहा।", errNet: "नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।",
    faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
    faq: [
      { q: "पैसा कब मिलेगा?", a: "स्कूल का भुगतान सीधे आपके Razorpay अकाउंट में आएगा — कोई इंतज़ार नहीं।" },
      { q: "कमीशन कब मिलेगा?", a: "Brainorax आपका दर्ज कमीशन तीन पूरे कार्यदिवस बीतने के बाद, अगले कार्यदिवस पर भुगतान करेगा।" },
      { q: "क्या अपने gateway और कीमत रख सकते हैं?", a: "हाँ, custom partnership के लिए आवेदन करें। Gateway, कीमत और payout शर्तें अलग तय होंगी।" },
      { q: "स्कूल को डेमो कैसे दिखाएं?", a: "डैशबोर्ड से 48 घंटे का डेमो स्कूल बनाएं और लिंक साझा करें।" },
      { q: "क्या स्कूल को ब्रेनोरैक्स के बारे में पता चलेगा?", a: "स्टूडेंट ऐप और रिपोर्ट पर 'Powered by Brainorax' होगा। चेकआउट और डैशबोर्ड पर आपका लोगो प्रमुखता से दिखेगा।" },
      { q: "स्कूल बिक्री की कोई सीमा है?", a: "स्टैंडर्ड प्लान में स्कूल बिक्री की कोई मासिक सीमा नहीं है।" },
    ],
  },
};

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hinglish", label: "Hinglish" },
  { code: "hi", label: "हिन्दी" },
];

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
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [form, setForm] = useState<FormData>({ name: "", company: "", email: "", phone: "", city: "", state: "", pan: "", gst: "", expectedSchools: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY) as Lang | null;
    if (saved && saved in T) setLang(saved);
  }, []);
  const changeLang = (l: Lang) => { setLang(l); localStorage.setItem(LANG_KEY, l); };
  const t = T[lang];

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) { setError(t.errMatch); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/partner/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, expectedSchools: Number(form.expectedSchools) || null }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || t.errFail); return; }
      router.push(data.redirect || "/partner/dashboard");
    } catch { setError(t.errNet); }
    finally { setLoading(false); }
  }

  const inputCls = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";
  const labelCls = "block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 uppercase tracking-wide";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-100 dark:from-[#070b14] dark:via-[#0d1225] dark:to-[#070b14]">
      <SiteNav ctaHref="#apply" ctaLabel={t.applyShort} />

      {/* Language switcher */}
      <div className="sticky top-16 z-30 flex justify-center px-4 pt-4">
        <div role="group" aria-label="Language" className="inline-flex gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur p-1 shadow-sm">
          {LANG_OPTIONS.map((o) => (
            <button
              key={o.code}
              id={`partner-lang-${o.code}`}
              type="button"
              onClick={() => changeLang(o.code)}
              aria-pressed={lang === o.code}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${lang === o.code ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`}
            >
              🌐 {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden py-16 px-4">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-indigo-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] bg-violet-500/8 rounded-full blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-700">
            {t.badge}
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            {t.h1a}<br />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">{t.h1b}</span>
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">{t.sub}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#apply" className="px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 transition-opacity">{t.apply}</a>
            <Link href="/partner/login" className="px-7 py-3.5 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 rounded-xl font-bold text-sm hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">{t.login}</Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-10">{t.howTitle}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {t.steps.map((s) => (
              <div key={s.n} className="bg-white dark:bg-slate-800/60 rounded-2xl p-6 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all">
                <Step {...s} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="py-16 px-4 bg-white/50 dark:bg-slate-900/30" id="plans">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-2">{t.plansTitle}</h2>
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-10">{t.plansSub}</p>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {PARTNER_PLANS.map((plan) => (
              <div key={plan.code} className={`relative rounded-2xl border p-6 flex flex-col gap-4 hover:-translate-y-1 transition-transform ${plan.highlight ? "border-indigo-500 bg-gradient-to-b from-indigo-50 to-white dark:from-indigo-900/20 dark:to-slate-800/60 shadow-xl shadow-indigo-500/10" : "border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/60"}`}>
                {plan.highlight && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-indigo-600 text-white text-[10px] font-black rounded-full tracking-widest uppercase">{t.popular}</div>}
                <div>
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{plan.name}</p>
                  <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">₹{plan.amount.toLocaleString("en-IN")}<span className="text-sm font-medium text-slate-500">/month</span></p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{plan.commissionPercent}% commission per successful school sale</p>
                </div>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 flex-1">
                  {t.feat(plan.commissionPercent).map((f) => (
                    <li key={f} className="flex items-center gap-2"><CheckIcon />{f}</li>
                  ))}
                </ul>
                <a href="#apply" className={`text-center py-2.5 rounded-xl text-sm font-bold transition-colors ${plan.highlight ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600"}`}>{t.applyShort}</a>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-500">GST is added to school-plan prices at checkout. Commission is calculated on the pre-GST plan price.</p>
          <div className="mt-2 grid sm:grid-cols-2 xl:grid-cols-4 gap-3">{SCHOOL_PLANS.map(plan => <div key={plan.code} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-4"><p className="font-bold text-slate-900 dark:text-white">{plan.name}</p>{plan.amount === null ? <><p className="mt-2 text-sm">Custom partnership</p><p className="text-xs text-slate-500 mt-1">Own gateway, prices and separately agreed terms.</p><a className="mt-3 inline-block text-sm font-bold text-indigo-700 underline dark:text-cyan-300" href="mailto:support@brainorax.com?subject=Custom%20Partner%20Plan">Request custom terms</a></> : <><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Plan ₹{plan.amount.toLocaleString("en-IN")} + GST ₹{getInstitutionPlanTaxAmount(plan.amount).toLocaleString("en-IN")}</p><p className="mt-1 text-xs text-slate-500">School checkout total: ₹{(plan.amount + getInstitutionPlanTaxAmount(plan.amount)).toLocaleString("en-IN")}</p><p className="mt-2 font-bold text-emerald-700 dark:text-emerald-300">30% commission: ₹{(plan.amount * .3).toLocaleString("en-IN", {minimumFractionDigits:2})}</p><p className="font-black text-emerald-700 dark:text-emerald-300">50% commission: ₹{(plan.amount * .5).toLocaleString("en-IN", {minimumFractionDigits:2})}</p></>}</div>)}</div>
          <div className="mt-5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 p-5"><h3 className="font-black text-slate-900 dark:text-white">Monthly commission examples · before partner subscription</h3><p className="text-xs text-slate-500 mt-1">Commission is before GST; subscription is ₹3,000/month for 30% or ₹5,000/month for 50%.</p><div className="mt-3 grid sm:grid-cols-3 gap-3">{[10,50,100].map(n => <div key={n} className="rounded-xl bg-white dark:bg-slate-900 p-4"><p className="text-xs text-slate-500">{n} sales · 100 students</p><p className="font-bold">30% ₹{(n * 3999 * .3).toLocaleString("en-IN", {minimumFractionDigits:2})} · 50% ₹{(n * 3999 * .5).toLocaleString("en-IN", {minimumFractionDigits:2})}</p><p className="mt-2 text-xs text-slate-500">{n} sales · 300 students</p><p className="font-bold">30% ₹{(n * 9999 * .3).toLocaleString("en-IN", {minimumFractionDigits:2})} · 50% ₹{(n * 9999 * .5).toLocaleString("en-IN", {minimumFractionDigits:2})}</p><p className="mt-2 text-xs text-slate-500">{n} sales · 500 students</p><p className="font-bold">30% ₹{(n * 19999 * .3).toLocaleString("en-IN", {minimumFractionDigits:2})} · 50% ₹{(n * 19999 * .5).toLocaleString("en-IN", {minimumFractionDigits:2})}</p></div>)}</div></div>
        </div>
      </section>

      {/* Demo plan note */}
      <section className="py-10 px-4">
        <div className="mx-auto max-w-3xl bg-gradient-to-r from-cyan-50 to-indigo-50 dark:from-cyan-900/20 dark:to-indigo-900/20 rounded-2xl border border-cyan-200 dark:border-cyan-700/40 p-6 flex gap-4">
          <div className="text-3xl">🎁</div>
          <div>
            <p className="font-black text-slate-900 dark:text-white">{t.demoTitle}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.demoText}</p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-4 bg-white/50 dark:bg-slate-900/30">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-10">{t.whyTitle}</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {t.benefits.map((b) => (
              <div key={b.title} className="flex gap-4 p-5 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 hover:border-indigo-300 transition-colors">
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
      <section className="py-20 px-4 scroll-mt-24" id="apply">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-2">{t.formTitle}</h2>
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-8">
            {t.formSub}<br />
            {t.already}{" "}
            <Link href="/partner/login" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">{t.loginLink}</Link>
          </p>

          {success ? (
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/40 rounded-2xl p-8 text-center space-y-3">
              <div className="text-5xl">🎉</div>
              <h3 className="text-xl font-black text-emerald-800 dark:text-emerald-300">{t.okTitle}</h3>
              <p className="text-emerald-700 dark:text-emerald-400 text-sm">{t.okText}</p>
              <Link href="/partner/login" className="inline-block mt-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">{t.loginPage}</Link>
            </div>
          ) : (
            <form id="partner-apply-form" onSubmit={handleApply} className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-8 space-y-5 shadow-sm">
              {error && <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3 text-sm text-red-700 dark:text-red-400">{error}</div>}
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>{t.f.name}</label><input className={inputCls} value={form.name} onChange={set("name")} placeholder="Ravi Sharma" required /></div>
                <div><label className={labelCls}>{t.f.company}</label><input className={inputCls} value={form.company} onChange={set("company")} placeholder="Sharma Education Pvt Ltd" required /></div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>{t.f.email}</label><input type="email" className={inputCls} value={form.email} onChange={set("email")} placeholder="ravi@sharma.com" required /></div>
                <div><label className={labelCls}>{t.f.phone}</label><input className={inputCls} value={form.phone} onChange={set("phone")} placeholder="9876543210" maxLength={10} required /></div>
              </div>
              <div>
                <label className={labelCls}>{t.f.schools}</label>
                <input type="number" className={inputCls} value={form.expectedSchools} onChange={set("expectedSchools")} placeholder="10" min={1} />
              </div>
              <hr className="border-slate-200 dark:border-slate-700" />
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>{t.f.pass}</label><input type="password" className={inputCls} value={form.password} onChange={set("password")} placeholder={t.f.passPh} required minLength={8} /></div>
                <div><label className={labelCls}>{t.f.confirm}</label><input type="password" className={inputCls} value={form.confirm} onChange={set("confirm")} placeholder={t.f.confirmPh} required minLength={8} /></div>
              </div>
              <button id="partner-apply-submit" type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 hover:opacity-90 transition-opacity disabled:opacity-60">
                {loading ? t.submitting : t.apply}
              </button>
              <p className="text-[11px] text-slate-400 text-center">
                {t.agree}{" "}
                <Link href="/terms" className="underline hover:text-indigo-500">{t.terms}</Link>{" "}{t.and}{" "}
                <Link href="/privacy" className="underline hover:text-indigo-500">{t.privacy}</Link>.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-white/50 dark:bg-slate-900/30">
        <div className="mx-auto max-w-2xl space-y-5">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white text-center mb-8">{t.faqTitle}</h2>
          {t.faq.map((f) => (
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

      <SiteFooter />
    </div>
  );
}
