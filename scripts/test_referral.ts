import { generateReferralCode, getUserReferralCode } from "../lib/referral";

console.log("=================================================");
console.log("APTORA AI REFERRAL CODE AUDIT & COLLISION TEST");
console.log("=================================================");

const codesSet = new Set<string>();

// 1. Test generateReferralCode for 1,000 unique users
for (let i = 0; i < 1000; i++) {
  const code = generateReferralCode(`Student_${i}`, codesSet);
  if (codesSet.has(code)) {
    console.error(`COLLISION DETECTED for code: ${code}`);
  }
  codesSet.add(code);
}
console.log(`Generated 1,000 unique referral codes. Total unique codes in Set: ${codesSet.size}`);

// 2. Test getUserReferralCode behavior
const userExisting = { id: "u123", name: "Raza Sahab", referralCode: "RZSH99" };
const userMissingCode = { id: "u456", name: "Raza Sahab", referralCode: "" };
const userNullCode = { id: "u789", name: "Fatima Noor" };

console.log("\nTesting getUserReferralCode:");
console.log("- User with existing code 'RZSH99':", getUserReferralCode(userExisting), "(Must return 'RZSH99')");
console.log("- User with missing code (ID 'u456'):", getUserReferralCode(userMissingCode), "(Must return deterministic code)");
console.log("- User with null code (ID 'u789'):", getUserReferralCode(userNullCode), "(Must return deterministic code)");

// Test idempotency: calling getUserReferralCode multiple times for same user without referralCode
const code1 = getUserReferralCode(userMissingCode);
const code2 = getUserReferralCode(userMissingCode);
console.log("- Idempotency check (code1 === code2):", code1 === code2 ? "PASSED" : "FAILED");

console.log("=================================================");
console.log("REFERRAL CODE AUDIT COMPLETE");
console.log("=================================================");
