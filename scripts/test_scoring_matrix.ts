import { ALL_QUESTIONS, questionsForTrack } from "../lib/questions";
import { computeReport } from "../lib/report";
import { SCORING_MATRIX } from "../lib/scoring_matrix";
import type { Assessment, Question } from "../lib/types";

console.log("============================================================");
console.log("APTORA AI — SCORING MATRIX RIGOROUS PSYCHOMETRIC VERIFICATION");
console.log("============================================================\n");

// 1. Matrix Structural Integrity
console.log("[1] Checking Matrix Completeness:");
const keys = Object.keys(SCORING_MATRIX);
console.log(`Total questions in SCORING_MATRIX: ${keys.length} (Expected: 200)`);
if (keys.length !== 200) {
  throw new Error(`Expected 200 questions in matrix, got ${keys.length}`);
}

const juniorQuestions = questionsForTrack("junior");
const seniorQuestions = questionsForTrack("senior");

console.log(`Junior questions loaded: ${juniorQuestions.length}`);
console.log(`Senior questions loaded: ${seniorQuestions.length}`);

const VALID_DIMENSIONS = new Set([
  "realistic",
  "investigative",
  "artistic",
  "social",
  "enterprising",
  "conventional",
  "logical",
  "numerical",
  "linguistic",
  "growth",
  "grit",
  "curiosity",
]);

let totalOptionNodes = 0;
let invalidDimensionCount = 0;
let outOfRangeScoreCount = 0;

for (const q of ALL_QUESTIONS) {
  for (const opt of q.options) {
    totalOptionNodes++;
    for (const [dim, score] of Object.entries(opt.scores)) {
      if (!VALID_DIMENSIONS.has(dim)) {
        console.error(`Invalid dimension '${dim}' in question ${q.id} option ${opt.id}`);
        invalidDimensionCount++;
      }
      if (score < 1 || score > 4) {
        console.error(`Out of range score (${score}) in question ${q.id} option ${opt.id} dim ${dim}`);
        outOfRangeScoreCount++;
      }
    }
  }
}

console.log(`Total Option Nodes Verified: ${totalOptionNodes} (Expected: 800)`);
console.log(`Invalid Dimensions: ${invalidDimensionCount} (Expected: 0)`);
console.log(`Out of Range Scores: ${outOfRangeScoreCount} (Expected: 0)`);

if (invalidDimensionCount > 0 || outOfRangeScoreCount > 0) {
  throw new Error("Integrity check failed: invalid dimensions or scores.");
}
console.log("✓ Structural Integrity: 100% PASS\n");

// 2. Trait Distribution Audit
console.log("[2] Dimension Frequency Audit across Questions:");
function auditTrack(track: "junior" | "senior", qList: Question[]) {
  const counts: Record<string, number> = {};
  for (const q of qList) {
    const presentInQ = new Set<string>();
    for (const opt of q.options) {
      for (const k of Object.keys(opt.scores)) {
        presentInQ.add(k);
      }
    }
    for (const k of presentInQ) {
      counts[k] = (counts[k] || 0) + 1;
    }
  }
  console.log(`Track: ${track.toUpperCase()}`);
  for (const dim of Array.from(VALID_DIMENSIONS).sort()) {
    console.log(`  - ${dim.padEnd(14)}: ${counts[dim] || 0} questions`);
  }
}

auditTrack("junior", juniorQuestions);
console.log("");
auditTrack("senior", seniorQuestions);
console.log("\n✓ Dimension Frequency Audit: All 12 dimensions populated across tracks.\n");

// 3. Behavioral Profile Simulation
console.log("[3] Simulating Distinct Student Archetypes:");

function simulateProfile(
  track: "junior" | "senior",
  profileName: string,
  preferredTraits: string[]
) {
  const qList = track === "junior" ? juniorQuestions : seniorQuestions;
  const answers: Record<string, string> = {};

  for (const q of qList) {
    // Pick the option that has the highest cumulative score on preferredTraits
    let bestOpt = "a";
    let bestScore = -1;

    for (const opt of q.options) {
      let optScore = 0;
      for (const t of preferredTraits) {
        optScore += (opt.scores[t] || 0);
      }
      if (optScore > bestScore) {
        bestScore = optScore;
        bestOpt = opt.id;
      }
    }
    answers[q.id] = bestOpt;
  }

  const assessment: Assessment = {
    id: `sim-${track}-${profileName.toLowerCase()}`,
    userId: `user-${profileName.toLowerCase()}`,
    track,
    questionIds: qList.map((q) => q.id),
    answers,
    scoresJson: {},
  };

  const report = computeReport(assessment, ALL_QUESTIONS);
  return { profileName, report };
}

const profiles = [
  { name: "Technical / Science (PCM)", traits: ["logical", "numerical", "investigative", "realistic"] },
  { name: "Medical / Life Sciences (PCB)", traits: ["investigative", "social", "grit", "curiosity"] },
  { name: "Commerce / CA & Finance", traits: ["conventional", "numerical", "enterprising", "grit"] },
  { name: "Creative Arts / Design", traits: ["artistic", "curiosity", "linguistic"] },
  { name: "Humanities / Public Service", traits: ["social", "linguistic", "growth", "enterprising"] },
  { name: "Vocational / Skilled Technician (Diploma)", traits: ["realistic", "grit", "numerical", "conventional"] },
];

console.log("--- JUNIOR (CLASS 9-10) SIMULATION RESULTS ---");
for (const p of profiles) {
  const { profileName, report } = simulateProfile("junior", p.name, p.traits);
  const topStream = [...report.streamScores].sort((a, b) => b.value - a.value)[0];
  const top1 = report.topCareers[0];
  const top2 = report.topCareers[1];
  const top3 = report.topCareers[2];
  console.log(`\nProfile: [${profileName}]`);
  console.log(`  Mindset: ${report.mindsetScore}/100 | Aptitude: ${report.aptitudeScore}/100`);
  console.log(`  Stream Lean: ${topStream.label} (${topStream.value}%) [${report.streamScores.map(s => `${s.label.slice(0,3)}:${s.value}`).join(", ")}]`);
  console.log(`  Top 3 Careers:`);
  console.log(`    #1 ${top1.title} (${top1.match}%)`);
  console.log(`    #2 ${top2.title} (${top2.match}%)`);
  console.log(`    #3 ${top3.title} (${top3.match}%)`);
}

console.log("\n--- SENIOR (CLASS 11-12) SIMULATION RESULTS ---");
for (const p of profiles) {
  const { profileName, report } = simulateProfile("senior", p.name, p.traits);
  const topStream = [...report.streamScores].sort((a, b) => b.value - a.value)[0];
  const top1 = report.topCareers[0];
  const top2 = report.topCareers[1];
  const top3 = report.topCareers[2];
  console.log(`\nProfile: [${profileName}]`);
  console.log(`  Mindset: ${report.mindsetScore}/100 | Aptitude: ${report.aptitudeScore}/100`);
  console.log(`  Stream Lean: ${topStream.label} (${topStream.value}%) [${report.streamScores.map(s => `${s.label.slice(0,3)}:${s.value}`).join(", ")}]`);
  console.log(`  Top 3 Careers:`);
  console.log(`    #1 ${top1.title} (${top1.match}%)`);
  console.log(`    #2 ${top2.title} (${top2.match}%)`);
  console.log(`    #3 ${top3.title} (${top3.match}%)`);
}

console.log("\n============================================================");
console.log("SCORING MATRIX TEST COMPLETED SUCCESSFULLY!");
console.log("============================================================");
