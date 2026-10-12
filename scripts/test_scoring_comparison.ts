import { ALL_QUESTIONS } from "../lib/questions";
import type { Assessment, Question } from "../lib/types";

const CAREERS = [
  { title: "PCM / Engineering & Tech", cluster: "Science", keys: { logical: 1.2, numerical: 1.2, investigative: 1.1, realistic: 0.7 }, tracks: ["junior", "senior"] },
  { title: "PCB / Medicine & Life Sciences", cluster: "Healthcare", keys: { investigative: 1.2, social: 1.1, grit: 1.0, numerical: 0.6 }, tracks: ["junior", "senior"] },
  { title: "Commerce / CA & Finance", cluster: "Commerce", keys: { numerical: 1.3, conventional: 1.3, grit: 0.8, enterprising: 0.5 }, tracks: ["junior", "senior"] },
  { title: "Humanities / Public Service", cluster: "Arts", keys: { social: 1.1, linguistic: 1.1, grit: 1.0, enterprising: 0.7 }, tracks: ["junior", "senior"] },
  { title: "Design / Creative Media", cluster: "Creative", keys: { artistic: 1.5, linguistic: 0.8, enterprising: 0.6 }, tracks: ["junior", "senior"] },
  { title: "Diploma / Skilled Technician", cluster: "Diploma", keys: { realistic: 1.4, numerical: 0.8, conventional: 0.6, grit: 0.8 }, tracks: ["junior", "senior"] },
  { title: "Software / AI Builder", cluster: "Technology", keys: { logical: 1.2, investigative: 1.3, numerical: 1.0, conventional: 0.3 }, tracks: ["senior"] },
  { title: "Entrepreneur / Business Owner", cluster: "Business", keys: { enterprising: 1.5, grit: 1.1, social: 0.6 }, tracks: ["junior", "senior"] },
];

function clamp(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function computeScores(answers: Record<string, string>, questionIds: string[]) {
  const totals: Record<string, number> = {};
  const counts: Record<string, number> = {};

  for (const qid of questionIds) {
    const q = ALL_QUESTIONS.find((x) => x.id === qid);
    const oid = answers[qid];
    if (!q || !oid) continue;
    const opt = q.options.find((o) => o.id === oid);
    if (!opt) continue;
    for (const [k, v] of Object.entries(opt.scores)) {
      totals[k] = (totals[k] || 0) + v;
      counts[k] = (counts[k] || 0) + 1;
    }
  }

  const avg = (k: string, fallback = 55) =>
    counts[k] ? clamp((totals[k] / (counts[k] * 4)) * 100) : fallback;

  return { totals, counts, avg };
}

function oldScore(cKeys: Record<string, number>, avgFn: (k: string) => number) {
  let raw = 38;
  for (const [k, w] of Object.entries(cKeys)) {
    raw += (avgFn(k) / 100) * w * 18;
  }
  return clamp(raw);
}

function newScore(cKeys: Record<string, number>, avgFn: (k: string) => number) {
  let weightedSum = 0;
  let weightTotal = 0;
  for (const [k, w] of Object.entries(cKeys)) {
    weightedSum += avgFn(k) * w;
    weightTotal += w;
  }
  return weightTotal > 0 ? clamp(weightedSum / weightTotal) : 55;
}

const seniorQuestions = ALL_QUESTIONS.filter((q) => q.track === "senior");
const seniorQIds = seniorQuestions.map((q) => q.id);

// Profile A: Creative
const answersA: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.artistic || 0) * 2 + (opt.scores.social || 0) * 2 + (opt.scores.linguistic || 0) * 1.5 + (opt.scores.growth || 0);
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersA[q.id] = bestOpt;
});

// Profile B: Technical
const answersB: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.logical || 0) * 3 + (opt.scores.numerical || 0) * 3 + (opt.scores.investigative || 0) * 2 + (opt.scores.realistic || 0);
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersB[q.id] = bestOpt;
});

// Profile C: Commerce
const answersC: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.conventional || 0) * 3 + (opt.scores.enterprising || 0) * 3 + (opt.scores.numerical || 0) * 2;
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersC[q.id] = bestOpt;
});

console.log("==========================================================================");
console.log("OLD VS NEW SCORING COMPARISON HARNESS");
console.log("==========================================================================");

const profiles = [
  { name: "Profile A (Creative / People-Oriented)", answers: answersA },
  { name: "Profile B (Logical / Technical)", answers: answersB },
  { name: "Profile C (Commerce / Business)", answers: answersC },
];

profiles.forEach(({ name, answers }) => {
  console.log(`\n--- ${name} ---`);
  const { avg } = computeScores(answers, seniorQIds);

  const results = CAREERS.map((c) => {
    const oldVal = oldScore(c.keys, avg);
    const newVal = newScore(c.keys, avg);
    return { title: c.title, oldVal, newVal, keys: c.keys };
  });

  const sortedOld = [...results].sort((a, b) => b.oldVal - a.oldVal);
  const sortedNew = [...results].sort((a, b) => b.newVal - a.newVal);

  console.log("OLD FORMULA (Baseline 38 + Weighted Sum):");
  sortedOld.forEach((r, idx) => console.log(`  #${idx + 1} ${r.title.padEnd(32)} : ${r.oldVal}%`));

  console.log("\nNEW FORMULA (Normalized Weighted Average):");
  sortedNew.forEach((r, idx) => console.log(`  #${idx + 1} ${r.title.padEnd(32)} : ${r.newVal}%`));
});

// Edge Case: Minimum / Low Answers
console.log("\n--- Edge Case: Low / Minimal Answers (option 'd' / lowest score everywhere) ---");
const answersLow: Record<string, string> = {};
seniorQuestions.forEach((q) => { answersLow[q.id] = q.options[q.options.length - 1].id; });
const { avg: avgLow } = computeScores(answersLow, seniorQIds);
CAREERS.forEach((c) => {
  console.log(`  ${c.title.padEnd(32)} -> Old: ${oldScore(c.keys, avgLow)}% | New: ${newScore(c.keys, avgLow)}%`);
});

// Edge Case: Half Unanswered / Incomplete Assessment
console.log("\n--- Edge Case: Half Assessment Completed (50/100 questions answered) ---");
const answersHalf: Record<string, string> = {};
seniorQuestions.slice(0, 50).forEach((q) => { answersHalf[q.id] = q.options[0].id; });
const { avg: avgHalf } = computeScores(answersHalf, seniorQIds.slice(0, 50));
CAREERS.forEach((c) => {
  console.log(`  ${c.title.padEnd(32)} -> Old: ${oldScore(c.keys, avgHalf)}% | New: ${newScore(c.keys, avgHalf)}%`);
});

console.log("\n==========================================================================");
