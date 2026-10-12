import { ALL_QUESTIONS } from "../lib/questions";
import { computeReport } from "../lib/report";
import type { Assessment } from "../lib/types";

console.log("=================================================");
console.log("APTORA AI SYNTHETIC PROFILE SCORING VERIFICATION");
console.log("=================================================");

const seniorQuestions = ALL_QUESTIONS.filter((q) => q.track === "senior");
console.log(`Total Senior Track Questions in Dataset: ${seniorQuestions.length}`);

// Profile A: Creative / People-Oriented
const answersA: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.artistic || 0) * 2 + (opt.scores.social || 0) * 2 + (opt.scores.linguistic || 0) * 1.5 + (opt.scores.growth || 0);
    if (s > maxScore) {
      maxScore = s;
      bestOpt = opt.id;
    }
  });
  answersA[q.id] = bestOpt;
});

const assessmentA: Assessment = {
  id: "test_a",
  userId: "user_a",
  status: "completed",
  track: "senior",
  questionIds: seniorQuestions.map((q) => q.id),
  answers: answersA,
  currentIdx: seniorQuestions.length,
  guideUnlocked: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const reportA = computeReport(assessmentA, ALL_QUESTIONS);
console.log("\n--- PROFILE A: CREATIVE & PEOPLE-ORIENTED ---");
console.log(`Mindset Score: ${reportA.mindsetScore}/100`);
console.log(`Aptitude Score: ${reportA.aptitudeScore}/100`);
console.log("Top Stream Scores:", reportA.streamScores.map((s) => `${s.label}: ${s.value}`).join(", "));
console.log("Top 3 Recommendations:");
reportA.topCareers.forEach((c, idx) => {
  console.log(`  #${idx + 1} ${c.title} (${c.cluster}) - ${c.match}% Match`);
  console.log(`     Reason: ${c.reason}`);
  console.log(`     Subjects: ${c.subjects.join(", ")}`);
});

// Profile B: Logical / Technical
const answersB: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.logical || 0) * 3 + (opt.scores.numerical || 0) * 3 + (opt.scores.investigative || 0) * 2 + (opt.scores.realistic || 0);
    if (s > maxScore) {
      maxScore = s;
      bestOpt = opt.id;
    }
  });
  answersB[q.id] = bestOpt;
});

const assessmentB: Assessment = {
  id: "test_b",
  userId: "user_b",
  status: "completed",
  track: "senior",
  questionIds: seniorQuestions.map((q) => q.id),
  answers: answersB,
  currentIdx: seniorQuestions.length,
  guideUnlocked: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const reportB = computeReport(assessmentB, ALL_QUESTIONS);
console.log("\n--- PROFILE B: LOGICAL & TECHNICAL ---");
console.log(`Mindset Score: ${reportB.mindsetScore}/100`);
console.log(`Aptitude Score: ${reportB.aptitudeScore}/100`);
console.log("Top Stream Scores:", reportB.streamScores.map((s) => `${s.label}: ${s.value}`).join(", "));
console.log("Top 3 Recommendations:");
reportB.topCareers.forEach((c, idx) => {
  console.log(`  #${idx + 1} ${c.title} (${c.cluster}) - ${c.match}% Match`);
  console.log(`     Reason: ${c.reason}`);
  console.log(`     Subjects: ${c.subjects.join(", ")}`);
});

// Profile C: Commerce / Business-Oriented
const answersC: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.conventional || 0) * 3 + (opt.scores.enterprising || 0) * 3 + (opt.scores.numerical || 0) * 2;
    if (s > maxScore) {
      maxScore = s;
      bestOpt = opt.id;
    }
  });
  answersC[q.id] = bestOpt;
});

const assessmentC: Assessment = {
  id: "test_c",
  userId: "user_c",
  status: "completed",
  track: "senior",
  questionIds: seniorQuestions.map((q) => q.id),
  answers: answersC,
  currentIdx: seniorQuestions.length,
  guideUnlocked: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const reportC = computeReport(assessmentC, ALL_QUESTIONS);
console.log("\n--- PROFILE C: COMMERCE & BUSINESS-ORIENTED ---");
console.log(`Mindset Score: ${reportC.mindsetScore}/100`);
console.log(`Aptitude Score: ${reportC.aptitudeScore}/100`);
console.log("Top Stream Scores:", reportC.streamScores.map((s) => `${s.label}: ${s.value}`).join(", "));
console.log("Top 3 Recommendations:");
reportC.topCareers.forEach((c, idx) => {
  console.log(`  #${idx + 1} ${c.title} (${c.cluster}) - ${c.match}% Match`);
  console.log(`     Reason: ${c.reason}`);
  console.log(`     Subjects: ${c.subjects.join(", ")}`);
});

console.log("\n=================================================");
console.log("SYNTHETIC PROFILE SCORING VERIFICATION COMPLETE");
console.log("=================================================");
