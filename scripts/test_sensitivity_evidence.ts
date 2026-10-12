import { ALL_QUESTIONS } from "../lib/questions";
import { computeReport } from "../lib/report";
import type { Assessment } from "../lib/types";

console.log("==========================================================================");
console.log("ANSWER SENSITIVITY & PERSONALIZED GUIDANCE EVIDENCE HARNESS");
console.log("==========================================================================");

const seniorQuestions = ALL_QUESTIONS.filter((q) => q.track === "senior");

// Profile 1: High Artistic + High Linguistic Answers
const answersP1: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.artistic || 0) * 4 + (opt.scores.linguistic || 0) * 3 + (opt.scores.growth || 0);
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersP1[q.id] = bestOpt;
});
const reportP1 = computeReport({
  id: "p1", userId: "u1", status: "completed", track: "senior",
  questionIds: seniorQuestions.map((q) => q.id), answers: answersP1, currentIdx: 100,
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}, ALL_QUESTIONS);

// Profile 2: High Investigative + High Social Answers (PCB / Medicine)
const answersP2: Record<string, string> = {};
seniorQuestions.forEach((q) => {
  let bestOpt = q.options[0].id;
  let maxScore = -1;
  q.options.forEach((opt) => {
    const s = (opt.scores.investigative || 0) * 4 + (opt.scores.social || 0) * 4 + (opt.scores.grit || 0) * 2;
    if (s > maxScore) { maxScore = s; bestOpt = opt.id; }
  });
  answersP2[q.id] = bestOpt;
});
const reportP2 = computeReport({
  id: "p2", userId: "u2", status: "completed", track: "senior",
  questionIds: seniorQuestions.map((q) => q.id), answers: answersP2, currentIdx: 100,
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}, ALL_QUESTIONS);

console.log("\n--- PROFILE 1 (ARTISTIC / CREATIVE RESPONSE) ---");
console.log(`Top 1 Recommendation : #${1} ${reportP1.topCareers[0].title} (${reportP1.topCareers[0].match}% Match)`);
console.log(`Recommended Subjects : ${reportP1.topCareers[0].subjects.join(", ")}`);
console.log(`Recommendation Reason: ${reportP1.topCareers[0].reason}`);
console.log(`Roadmap Step 1       : ${reportP1.topCareers[0].roadmap[0]}`);

console.log("\n--- PROFILE 2 (INVESTIGATIVE / HEALTHCARE RESPONSE) ---");
console.log(`Top 1 Recommendation : #${1} ${reportP2.topCareers[0].title} (${reportP2.topCareers[0].match}% Match)`);
console.log(`Recommended Subjects : ${reportP2.topCareers[0].subjects.join(", ")}`);
console.log(`Recommendation Reason: ${reportP2.topCareers[0].reason}`);
console.log(`Roadmap Step 1       : ${reportP2.topCareers[0].roadmap[0]}`);

console.log("\n==========================================================================");
console.log("PERSONALIZED SENSITIVITY VERIFICATION COMPLETE");
console.log("==========================================================================");
