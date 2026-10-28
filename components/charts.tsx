"use client";

import type { NamedScore } from "@/lib/types";
import { romanizeHindi } from "@/lib/hindi-romanization";

const GRADIENTS = [
  "from-emerald-500 to-teal-400",
  "from-indigo-500 to-cyan-400",
  "from-amber-500 to-orange-400",
  "from-rose-500 to-pink-400",
  "from-purple-500 to-indigo-400",
  "from-cyan-500 to-blue-400",
  "from-orange-500 to-amber-400",
  "from-teal-500 to-emerald-400",
];

export function HBarChart({
  title,
  items,
  max = 100,
  hindi = false,
  hinglish = false,
}: {
  title: string;
  items: NamedScore[];
  max?: number;
  hindi?: boolean;
  hinglish?: boolean;
}) {
  const peak = Math.max(max, ...items.map((i) => i.value), 1);
  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 shadow-lg">
      <h3 className="mb-4 text-center font-heading text-sm font-extrabold uppercase tracking-widest text-slate-800 dark:text-slate-100">
        {title}
      </h3>
      <div className="space-y-3">
        {items.map((it, idx) => {
          const pct = Math.min(100, Math.max(12, Math.round((it.value / peak) * 100)));
          const grad = GRADIENTS[idx % GRADIENTS.length];
          return (
            <div key={it.key} className="flex items-center gap-3">
              <span className="w-36 shrink-0 text-right text-xs font-semibold text-slate-700 dark:text-slate-300">
                {hindi ? (hinglish ? romanizeHindi(it.labelHi) : it.labelHi) : it.label}
              </span>
              <div className="relative h-6 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800/90 p-0.5 border border-slate-200/50 dark:border-slate-700/50">
                <div
                  className={`flex h-full items-center justify-end rounded-full bg-gradient-to-r ${grad} pr-2.5 text-[11px] font-black text-white shadow-sm transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                >
                  {it.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VBarChart({
  title,
  items,
  hindi = false,
  hinglish = false,
}: {
  title: string;
  items: NamedScore[];
  hindi?: boolean;
  hinglish?: boolean;
}) {
  const peak = Math.max(100, ...items.map((i) => i.value), 1);
  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 shadow-lg">
      <h3 className="mb-4 text-center font-heading text-sm font-extrabold uppercase tracking-widest text-slate-800 dark:text-slate-100">
        {title}
      </h3>
      <div className="flex h-48 items-end justify-around gap-3 border-b border-l border-slate-200 dark:border-slate-700 px-3 pb-2 pt-6">
        {items.map((it, i) => {
          const pct = Math.min(100, Math.max(15, Math.round((it.value / peak) * 100)));
          const grad = GRADIENTS[i % GRADIENTS.length];
          return (
            <div key={it.key} className="flex h-full flex-1 flex-col items-center justify-end group">
              <span className="mb-1.5 text-xs font-black text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                {it.value}
              </span>
              <div
                className={`w-9 rounded-t-2xl bg-gradient-to-t ${grad} shadow-md transition-all duration-700 group-hover:scale-105`}
                style={{ height: `${pct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex justify-around gap-2 text-center">
        {items.map((it, i) => (
          <span
            key={it.key}
            className="flex-1 text-[11px] font-extrabold tracking-wide text-slate-700 dark:text-slate-200"
          >
            {hindi ? (hinglish ? romanizeHindi(it.labelHi) : it.labelHi) : it.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ScoreTable({
  title,
  items,
  hindi = false,
  hinglish = false,
  headerColor = "from-indigo-600 to-purple-600",
}: {
  title: string;
  items: NamedScore[];
  hindi?: boolean;
  hinglish?: boolean;
  headerColor?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className={`bg-gradient-to-r ${headerColor} text-white font-heading font-extrabold uppercase tracking-wider`}>
            <th className="px-4 py-3 text-xs">{title}</th>
            <th className="px-4 py-3 text-xs text-right">Score</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((it, i) => (
            <tr
              key={it.key}
              className={i % 2 ? "bg-slate-50/60 dark:bg-slate-800/40" : "bg-white dark:bg-slate-900"}
            >
              <td className="px-4 py-2.5 font-bold text-slate-800 dark:text-slate-200">
                {hindi ? (hinglish ? romanizeHindi(it.labelHi) : it.labelHi) : it.label}
              </td>
              <td className="px-4 py-2.5 font-mono font-black text-right text-indigo-600 dark:text-cyan-400">
                {it.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BandLegend() {
  const rows = [
    ["High Dominant", "> 80", "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30"],
    ["Dominant", "62 - 80", "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/30"],
    ["Less Dominant", "45 - 61", "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30"],
    ["Need Attention", "< 45", "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/30"],
  ];
  return (
    <div className="grid gap-1.5 text-xs">
      {rows.map(([l, r, c]) => (
        <div key={l} className={`flex items-center justify-between rounded-xl border px-3 py-2 font-semibold ${c}`}>
          <span>{l}</span>
          <span className="font-mono font-bold">{r}</span>
        </div>
      ))}
    </div>
  );
}

export function Donut({ value, label }: { value: number; label: string }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center">
        <svg width="110" height="110" viewBox="0 0 100 100">
          <defs>
            <linearGradient id={`donutGrad-${label}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="10" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={`url(#donutGrad-${label})`}
            strokeWidth="10"
            strokeDasharray={c}
            strokeDashoffset={offset}
            transform="rotate(-90 50 50)"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="font-mono text-2xl font-black text-slate-900 dark:text-white">{value}</span>
          <span className="text-[9px] font-extrabold uppercase text-slate-400">/100</span>
        </div>
      </div>
      <p className="mt-2 text-xs font-extrabold uppercase tracking-widest text-slate-700 dark:text-slate-300 font-heading">
        {label}
      </p>
    </div>
  );
}
