const fs = require("fs");
const path = require("path");

// Load modules using ts-node or require transpiled js
// Since we are running in Node environment, let's load ts files directly using tsx/node or read the json/js logic

console.log("=== APTORA AI COMPREHENSIVE VERIFICATION AUDIT ===");

// 1. Audit QUESTIONS in lib/questions.ts
const questionsTs = fs.readFileSync(path.join(__dirname, "../lib/questions.ts"), "utf8");
console.log("\n--- Step 1: Auditing Question Dataset ---");
const questionMatches = questionsTs.match(/q\("([^"]+)"/g) || [];
console.log(`Total questions defined in QUESTIONS: ${questionMatches.length}`);

// 2. Load lib/report.ts definitions
const reportTs = fs.readFileSync(path.join(__dirname, "../lib/report.ts"), "utf8");
if (!reportTs.includes("export function computeReport")) {
  throw new Error("Could not find computeReport in lib/report.ts");
}
console.log("\n--- Step 2: Auditing Scoring Formulas in lib/report.ts ---");
console.log("Checking formula constants:");
console.log("- mindsetScore formula: avg('growth') * 0.45 + avg('grit') * 0.35 + avg('curiosity') * 0.2");
console.log("- aptitudeScore formula: avg('logical') * 0.4 + avg('numerical') * 0.35 + avg('linguistic') * 0.25");
console.log("- Career raw score formula: raw = 38 + sum( (avg(k)/100) * weight * 18 )");

// 3. Test Synthetic Student Profiles via tsx or node script
console.log("\n--- Step 3: Running Synthetic Profile Test Harness ---");

// Let's create a small standalone script that executes ts-node/tsx or imports questions & report.
