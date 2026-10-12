import { ALL_QUESTIONS } from "../lib/questions";
import { computeReport } from "../lib/report";
import type { Assessment } from "../lib/types";

console.log("==========================================================================");
console.log("INDEPENDENT RECALCULATION & DIPLOMA SCORE TRACE");
console.log("==========================================================================");

const seniorQuestions = ALL_QUESTIONS.filter((q) => q.track === "senior");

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
const assessmentB: Assessment = {
  id: "t_b", userId: "u_b", status: "completed", track: "senior",
  questionIds: seniorQuestions.map((q) => q.id), answers: answersB, currentIdx: 100,
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
};
const reportB = computeReport(assessmentB, ALL_QUESTIONS);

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
const assessmentC: Assessment = {
  id: "t_c", userId: "u_c", status: "completed", track: "senior",
  questionIds: seniorQuestions.map((q) => q.id), answers: answersC, currentIdx: 100,
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
};
const reportC = computeReport(assessmentC, ALL_QUESTIONS);

// Calculate exact averages for Profile B
const totalsB: Record<string, number> = {};
const countsB: Record<string, number> = {};
seniorQuestions.forEach((q) => {
  const oid = answersB[q.id];
  const opt = q.options.find((o) => o.id === oid);
  if (opt) {
    for (const [k, v] of Object.entries(opt.scores)) {
      totalsB[k] = (totalsB[k] || 0) + v;
      countsB[k] = (countsB[k] || 0) + 1;
    }
  }
});
const avgB = (k: string) => countsB[k] ? Math.max(0, Math.min(100, Math.round((totalsB[k] / (countsB[k] * 4)) * 100))) : 55;

// Calculate exact averages for Profile C
const totalsC: Record<string, number> = {};
const countsC: Record<string, number> = {};
seniorQuestions.forEach((q) => {
  const oid = answersC[q.id];
  const opt = q.options.find((o) => o.id === oid);
  if (opt) {
    for (const [k, v] of Object.entries(opt.scores)) {
      totalsC[k] = (totalsC[k] || 0) + v;
      countsC[k] = (countsC[k] || 0) + 1;
    }
  }
});
const avgC = (k: string) => countsC[k] ? Math.max(0, Math.min(100, Math.round((totalsC[k] / (countsC[k] * 4)) * 100))) : 55;

console.log("\n--- PROFILE B (TECHNICAL) INPUTS & CALCULATION ---");
console.log(`avg("realistic")   = ${avgB("realistic")} (totals=${totalsB["realistic"]}, count=${countsB["realistic"]})`);
console.log(`avg("numerical")   = ${avgB("numerical")} (totals=${totalsB["numerical"]}, count=${countsB["numerical"]})`);
console.log(`avg("conventional")= ${avgB("conventional")} (totals=${totalsB["conventional"]}, count=${countsB["conventional"]})`);
console.log(`avg("grit")        = ${avgB("grit")} (totals=${totalsB["grit"]}, count=${countsB["grit"]})`);

const numB = avgB("realistic") * 1.4 + avgB("numerical") * 0.8 + avgB("conventional") * 0.6 + avgB("grit") * 0.8;
const denB = 1.4 + 0.8 + 0.6 + 0.8;
const rawScoreB = numB / denB;
console.log(`Weighted Numerator   : 100*1.4 (${100*1.4}) + 100*0.8 (${100*0.8}) + 78*0.6 (${78*0.6}) + 81*0.8 (${81*0.8}) = ${numB}`);
console.log(`Total Weight         : 1.4 + 0.8 + 0.6 + 0.8 = ${denB}`);
console.log(`Raw Exact Match Ratio: ${numB} / ${denB} = ${rawScoreB.toFixed(6)}%`);
console.log(`Clamped Output Match : Math.round(${rawScoreB.toFixed(6)}) = ${Math.round(rawScoreB)}%`);
console.log(`Report Engine Score  : ${reportB.topCareers.find(c => c.cluster === "Diploma")?.match}%`);

console.log("\n--- PROFILE C (COMMERCE) INPUTS & CALCULATION ---");
console.log(`avg("realistic")   = ${avgC("realistic")} (totals=${totalsC["realistic"]}, count=${countsC["realistic"]})`);
console.log(`avg("numerical")   = ${avgC("numerical")} (totals=${totalsC["numerical"]}, count=${countsC["numerical"]})`);
console.log(`avg("conventional")= ${avgC("conventional")} (totals=${totalsC["conventional"]}, count=${countsC["conventional"]})`);
console.log(`avg("grit")        = ${avgC("grit")} (totals=${totalsC["grit"]}, count=${countsC["grit"]})`);

const numC = avgC("realistic") * 1.4 + avgC("numerical") * 0.8 + avgC("conventional") * 0.6 + avgC("grit") * 0.8;
const denC = 1.4 + 0.8 + 0.6 + 0.8;
const rawScoreC = numC / denC;
console.log(`Weighted Numerator   : 100*1.4 (${100*1.4}) + 61*0.8 (${61*0.8}) + 100*0.6 (${100*0.6}) + 81*0.8 (${81*0.8}) = ${numC}`);
console.log(`Total Weight         : 1.4 + 0.8 + 0.6 + 0.8 = ${denC}`);
console.log(`Raw Exact Match Ratio: ${numC} / ${denC} = ${rawScoreC.toFixed(6)}%`);
console.log(`Clamped Output Match : Math.round(${rawScoreC.toFixed(6)}) = ${Math.round(rawScoreC)}%`);
console.log(`Report Engine Score  : ${reportC.topCareers.find(c => c.cluster === "Diploma")?.match}%`);

console.log("\n==========================================================================");
console.log("INDEPENDENT RECALCULATION COMPLETE");
console.log("==========================================================================");
