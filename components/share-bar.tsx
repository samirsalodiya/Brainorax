"use client";

import { useState } from "react";
import Link from "next/link";
import { SHARE_TEXT, shareUrl } from "@/lib/referral";

export function ShareBar({ code }: { code?: string }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://brainorax.com";

  if (!code) {
    return (
      <div className="glass rounded-3xl p-6 border border-amber-500/30 dark:border-amber-500/20 shadow-xl relative overflow-hidden bg-gradient-to-br from-amber-500/5 via-indigo-500/5 to-cyan-500/5">
        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-black text-xs uppercase tracking-widest font-heading">
          <span className="text-base">🔒</span> REFERRAL CODE LOCKED
        </div>
        <p className="mt-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          100-question assessment complete karke result milne ke baad aapka referral code unlock hoga. Review dena optional hai; code ke liye zaroori nahi.
        </p>
        <div className="mt-3 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50 flex items-center gap-2.5">
          <span className="text-base">🎁</span>
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
            Complete the test and get your result to unlock your referral code.
          </p>
        </div>
        <Link
          href="/assessment"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 px-6 py-3 text-xs md:text-sm font-extrabold text-white shadow-lg shadow-indigo-500/25 hover:scale-[1.02] transition-all cursor-pointer"
        >
          Complete Assessment Test Now →
        </Link>
      </div>
    );
  }

  const link = shareUrl(code, origin);
  const text = SHARE_TEXT(code);

  function copy() {
    navigator.clipboard.writeText(`${text}\n${link}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  const wa = `https://wa.me/?text=${encodeURIComponent(`${text}\n${link}`)}`;

  return (
    <div className="glass rounded-3xl p-6 border border-indigo-100 dark:border-indigo-900/50 shadow-xl relative overflow-hidden">
      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-black text-xs uppercase tracking-widest font-heading">
        <span>✓</span> YOUR REFERRAL CODE
      </div>
      <p className="mt-2 font-mono text-3xl md:text-4xl font-black tracking-[0.25em] gradient-text">{code}</p>
      <p className="mt-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        🎉 Test result ke baad code unlock hua. Naya user aapke code se register kare, ya existing user paid Guidebook/Combo kharidte waqt code lagaye, to ek baar ₹19 reward milega. Review dena optional hai.
      </p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <a href={wa} target="_blank" rel="noreferrer" className="btn-primary px-5 py-2.5 text-xs md:text-sm font-extrabold shadow-md">
          WhatsApp Share
        </a>
        <button
          onClick={copy}
          className="glass-pill rounded-full px-5 py-2.5 text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-all cursor-pointer"
        >
          {copied ? "✓ Copied" : "Copy Link"}
        </button>
        <button
          onClick={() => {
            copy();
            alert("Instagram Story: code copied. Paste on your story with Brainorax sticker vibe.");
          }}
          className="glass-pill rounded-full px-5 py-2.5 text-xs md:text-sm font-bold text-pink-600 dark:text-pink-400 border border-pink-200 dark:border-pink-900/50 hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-all cursor-pointer"
        >
          Instagram Story
        </button>
      </div>
    </div>
  );
}
