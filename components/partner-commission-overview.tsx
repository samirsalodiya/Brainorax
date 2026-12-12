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
    estimates: "Monthly commission estimate",
    estimateNote: "Estimated amount after this partner plan’s monthly fee; GST is excluded from commission. This is not net profit after other costs or taxes.",
    sales: "school sales / month",
    seats: "students",
    gross: "Gross commission",
    fee: "Monthly plan fee",
    net: "Estimated balance",
    formula: "Estimate = pre-GST commission − monthly partner fee",
    plan: "partner plan",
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
    estimates: "Mahine ki commission estimate",
    estimateNote: "Is partner plan ki monthly fee ghataane ke baad ka estimate. Commission GST se pehle calculate hota hai. Baaki kharche aur tax ghataane ke baad yeh final profit nahi hai.",
    sales: "school sale / month",
    seats: "students",
    gross: "Total commission",
    fee: "Monthly plan fee",
    net: "Fee ke baad estimate",
    formula: "Estimate = GST se pehle ka commission − monthly partner fee",
    plan: "partner plan",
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
    estimates: "मासिक कमीशन अनुमान",
    estimateNote: "पार्टनर प्लान की मासिक फीस घटाने के बाद का अनुमान। कमीशन GST से पहले की कीमत पर है। अन्य खर्च और टैक्स घटाने के बाद यह अंतिम मुनाफ़ा नहीं है।",
    sales: "स्कूल बिक्री / महीना",
    seats: "स्टूडेंट",
    gross: "कुल कमीशन",
    fee: "मासिक प्लान फीस",
    net: "फीस के बाद अनुमान",
    formula: "अनुमान = GST से पहले का कमीशन − मासिक पार्टनर फीस",
    plan: "पार्टनर प्लान",
  },
} as const;

const SALES_COUNTS = [1, 10, 50] as const;
const STANDARD_PLANS = SCHOOL_PLANS.filter((plan) => plan.amount !== null);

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

      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-cyan-50 p-4 dark:border-indigo-900/60 dark:from-indigo-950/40 dark:to-slate-900 sm:p-5">
        <div className="mb-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white">{copy.estimates}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{copy.estimateNote}</p>
          <p className="mt-1 text-[11px] font-semibold text-indigo-700 dark:text-cyan-300">{copy.formula}</p>
        </div>
        <div className="space-y-4">
          {([
            { rate: 30, fee: 3000, style: "border-cyan-200 dark:border-cyan-800" },
            { rate: 50, fee: 5000, style: "border-violet-200 dark:border-violet-800" },
          ] as const).map(({ rate, fee, style }) => (
            <section key={rate} className={`rounded-2xl border bg-white/90 p-4 dark:bg-slate-900/80 ${style}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-black text-slate-900 dark:text-white">{rate}% {copy.plan}</h4>
                <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{copy.fee}: ₹{fee.toLocaleString("en-IN")}/month</p>
              </div>
              <div className="mt-3 grid gap-3 lg:grid-cols-3">
                {SALES_COUNTS.map((count) => (
                  <div key={count} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                    <h5 className="mb-2 text-xs font-black uppercase tracking-wide text-slate-600 dark:text-slate-300">{count} {copy.sales}</h5>
                    <div className="space-y-2">
                      {STANDARD_PLANS.map((plan) => {
                        const base = plan.amount!;
                        const commission = Math.round(base * count * rate) / 100;
                        const balance = commission - fee;
                        return (
                          <div key={plan.code} className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2 first:border-0 first:pt-0 dark:border-slate-700">
                            <span className="text-xs text-slate-600 dark:text-slate-300">{plan.seats} {copy.seats}</span>
                            <span className="text-right text-xs text-slate-500 dark:text-slate-400"><span className="block">{copy.gross}: <strong className="text-slate-800 dark:text-slate-100">{money(commission)}</strong></span><span className={`block font-bold ${balance < 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-300"}`}>{copy.net}: {money(balance)}</span></span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
