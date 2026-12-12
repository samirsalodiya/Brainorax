import { getInstitutionPlanTaxAmount, SCHOOL_PLANS } from "@/lib/b2b-plans";

type Language = "en" | "hinglish" | "hi";

const COPY = {
  en: {
    prices: "School plan prices & commission per sale",
    priceNote: "Schools pay the plan price plus 18% GST. Commission is calculated on the plan price before GST.",
    base: "Plan price",
    gst: "18% GST",
    checkout: "School pays",
    commission: "commission",
    custom: "Custom partnership",
    customNote: "Custom gateway, prices and terms are agreed separately.",
    request: "Request custom terms",
  },
  hinglish: {
    prices: "School plan ki price aur har sale ka commission",
    priceNote: "School plan price ke saath 18% GST pay karta hai. Commission GST se pehle wali plan price par calculate hota hai.",
    base: "Plan price",
    gst: "18% GST",
    checkout: "School total pay karega",
    commission: "commission",
    custom: "Custom partnership",
    customNote: "Apna gateway, price aur terms alag se decide honge.",
    request: "Custom terms ke liye baat karein",
  },
  hi: {
    prices: "स्कूल प्लान की कीमत और हर बिक्री पर कमीशन",
    priceNote: "स्कूल प्लान की कीमत के साथ 18% GST देता है। कमीशन GST से पहले की प्लान कीमत पर लगता है।",
    base: "प्लान कीमत",
    gst: "18% GST",
    checkout: "स्कूल का कुल भुगतान",
    commission: "कमीशन",
    custom: "कस्टम पार्टनरशिप",
    customNote: "कस्टम गेटवे, कीमत और शर्तें अलग से तय होंगी।",
    request: "कस्टम शर्तों के लिए संपर्क करें",
  },
} as const;

function money(amount: number) {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function PartnerCommissionOverview({ language = "en" }: { language?: Language }) {
  const copy = COPY[language];

  return (
    <section className="mt-7 space-y-5" aria-label={copy.prices}>
      <div>
        <h3 className="text-lg font-black text-slate-900 dark:text-white">{copy.prices}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{copy.priceNote}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SCHOOL_PLANS.map((plan) => (
            <article key={plan.code} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
              <h4 className="font-bold text-slate-900 dark:text-white">{plan.name}</h4>
              {plan.amount === null ? (
                <>
                  <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{copy.custom}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{copy.customNote}</p>
                  <a className="mt-3 inline-block text-sm font-bold text-indigo-700 underline dark:text-cyan-300" href="mailto:support@brainorax.com?subject=Custom%20Partner%20Plan">{copy.request}</a>
                </>
              ) : (
                <>
                  <dl className="mt-3 space-y-1.5 text-sm">
                    <div className="flex justify-between gap-2 text-slate-600 dark:text-slate-300"><dt>{copy.base}</dt><dd className="font-semibold">₹{plan.amount.toLocaleString("en-IN")}</dd></div>
                    <div className="flex justify-between gap-2 text-slate-600 dark:text-slate-300"><dt>{copy.gst}</dt><dd className="font-semibold">₹{getInstitutionPlanTaxAmount(plan.amount).toLocaleString("en-IN")}</dd></div>
                    <div className="flex justify-between gap-2 border-t border-slate-100 pt-2 font-black text-slate-900 dark:border-slate-700 dark:text-white"><dt>{copy.checkout}</dt><dd>₹{(plan.amount + getInstitutionPlanTaxAmount(plan.amount)).toLocaleString("en-IN")}</dd></div>
                  </dl>
                  <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs dark:bg-emerald-950/30">
                    <p className="font-bold text-emerald-800 dark:text-emerald-300">30% {copy.commission}: {money(plan.amount * 0.3)}</p>
                    <p className="mt-1 font-bold text-emerald-800 dark:text-emerald-300">50% {copy.commission}: {money(plan.amount * 0.5)}</p>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      </div>

    </section>
  );
}
