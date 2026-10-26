"use client";

import { useState } from "react";
import { getAssessmentPrice, getComboPrice, getGuidePrice, isLaunchOfferActive } from "@/lib/referral";

interface FAQItem {
  q: string;
  a: string;
  tag: string;
}

const FAQS: FAQItem[] = [
  {
    q: "Kya assessment aur result free hain?",
    a: "Haan. Class 9–12 ke 100-question assessment aur After Graduate aur Job Seeker ke 120-question assessment ka result 20 November 2026 tak free hai. Career Guidebook alag se launch offer mein ₹99 ki hai. 21 November 2026 se assessment ₹99 aur Guidebook ₹149 ki hogi.",
    tag: "Free Trial",
  },
  {
    q: "Assessment complete karne me kitna samay lagta hai?",
    a: "Class 9–12 assessment mein 100 questions hain. After Graduate aur Job Seeker Career Discovery mein 120 questions, 6 modules mein hain. Samay aapki pace ke hisaab se alag ho sakta hai; aap apni suvidha se jawab dein.",
    tag: "Duration",
  },
  {
    q: "AI Report aur Career Guide Booklet mujhe kaise milegi?",
    a: "Assessment submit karte hi aapki result report account mein free milti hai. Career Guidebook PDF alag se download kar sakte hain: 20 November 2026 tak ₹99, aur 21 November se ₹149. Us date ke baad assessment ₹99 hoga; assessment aur Guidebook saath lene par total ₹248 hoga.",
    tag: "Delivery & PDF",
  },
  {
    q: "Kya yeh test Hindi aur regional bhashaon me available hai?",
    a: "Ji haan! Brainorax 10 Pramukh Indian Bhashaon (English, Hindi, Bengali, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Odia) me available hai. Website ke top-right corner se aap kabhi bhi apni comfortable language choose kar sakte hain.",
    tag: "10 Languages",
  },
  {
    q: "Refer & Earn se paise kaise milte hain aur UPI withdrawal kaise hoga?",
    a: "Aapka referral code test complete karke result dekhne par unlock hota hai; review optional hai. Naya user aapke code se register kare to account banne par ₹19 reward milega. Ya existing user paid Guidebook/Combo purchase ke waqt code use kare to payment verify hone par ₹19 reward milega. Har referred account par ek hi reward milta hai. 10 unique rewarded referrals ke baad positive wallet balance se UPI payout request kar sakte hain.",
    tag: "Referral & UPI",
  },
  {
    q: "Kya Schools, Colleges aur Coaching Institutes bulk testing karwa sakte hain?",
    a: "Haan! Hamare paas educational institutions ke liye dedicated School Command Dashboard aur institutional bulk pricing available hai. Aap hamare 'For Schools' page par jakar institutional demo book kar sakte hain.",
    tag: "For Schools",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const assessmentPrice = getAssessmentPrice();
  const guidePrice = getGuidePrice();
  const comboPrice = getComboPrice();
  const offerActive = isLaunchOfferActive();
  const faqs = FAQS.map((item, index) => {
    if (index === 0) {
      return {
        ...item,
        a: `${offerActive ? "Class 9–12 ke 100-question aur After Graduate/Job Seeker ke 120-question assessment aur result 20 November 2026 tak free hain." : `Assessment aur result ₹${assessmentPrice} mein hain (Class 9–12: 100 questions; After Graduate/Job Seeker: 120 questions).`} Career Guidebook alag se ₹${guidePrice} ki hai${offerActive ? "" : `; assessment aur Guidebook saath lene par total ₹${comboPrice} hoga`}.`,
      };
    }

    if (index === 2) {
      return {
        ...item,
        a: `Assessment complete karte hi aapki category-specific result report free milti hai. Career Guidebook PDF alag se download kar sakte hain: ${offerActive ? "20 November 2026 tak" : "abhi"} ₹${guidePrice}. ${offerActive ? "21 November 2026 se assessment ₹99 aur Guidebook ₹149 ki hogi." : `Assessment aur Guidebook saath lene par total ₹${comboPrice} hoga.`}`,
      };
    }

    return item;
  });

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="mx-auto w-full max-w-6xl px-4 py-16">
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
        <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 border border-indigo-500/20 inline-block">
          ❓ Frequently Asked Questions
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold font-heading text-slate-900 dark:text-white">
          Aapke Sabhi Sawalon Ke Sahi Jawab
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Stream selection test, payment security, aur referral rewards se jude aam sawal aur unke saral uttar.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-3.5">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl transition-all duration-200 border ${
                isOpen
                  ? "bg-white dark:bg-slate-900 border-indigo-500/60 shadow-lg"
                  : "glass border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-300 dark:hover:border-indigo-800"
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 cursor-pointer"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-cyan-400 border border-indigo-200/50 dark:border-indigo-800/50 shrink-0">
                    {item.tag}
                  </span>
                  <span className="text-sm md:text-base font-bold text-slate-900 dark:text-white">
                    {item.q}
                  </span>
                </div>
                <span
                  className={`text-lg font-bold text-indigo-600 dark:text-cyan-400 transition-transform duration-200 shrink-0 ${
                    isOpen ? "rotate-45" : "rotate-0"
                  }`}
                >
                  +
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/60">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Help Card */}
      <div className="mt-10 max-w-xl mx-auto text-center glass rounded-2xl p-5 border border-indigo-200/60 dark:border-indigo-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-left">
          <p className="text-xs font-bold text-slate-900 dark:text-white">Koi aur sawal hai jo yahan nahi mila?</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Hamari team se direct baat karein: support@brainorax.com</p>
        </div>
        <a
          href="mailto:support@brainorax.com?subject=Question%20about%20Brainorax"
          className="btn-primary px-4 py-2 text-xs font-extrabold shadow-sm whitespace-nowrap"
        >
          Email Support →
        </a>
      </div>
    </section>
  );
}
