const fs = require('fs');

const orig = fs.readFileSync('lib/questions.ts', 'utf8');
const seniorGen = fs.readFileSync('scripts/senior_questions_gen.ts', 'utf8');

// Find where opt ends
const optMarker = 'function opt(\n  id: string,\n  text: string,\n  textHi: string,\n  scores: Record<string, number>,\n  textHinglish?: string\n): QuestionOption {\n  return { id, text, textHi, textHinglish: textHinglish || text, scores };\n}\n';
const optMarkerCRLF = 'function opt(\r\n  id: string,\r\n  text: string,\r\n  textHi: string,\r\n  scores: Record<string, number>,\r\n  textHinglish?: string\r\n): QuestionOption {\r\n  return { id, text, textHi, textHinglish: textHinglish || text, scores };\r\n}\r\n';

let optIdx = orig.indexOf(optMarkerCRLF);
let optLen = optMarkerCRLF.length;
if (optIdx === -1) {
  optIdx = orig.indexOf(optMarker);
  optLen = optMarker.length;
}

if (optIdx === -1) {
  console.error('opt marker not found!');
  process.exit(1);
}

// Find where junior begins
const juniorMarker = '// ============================================================================\r\n// APPROVED JUNIOR QUESTION BANK (CLASS 9-10) — 100 QUESTIONS (Q1 - Q100)';
const juniorMarkerLF = '// ============================================================================\n// APPROVED JUNIOR QUESTION BANK (CLASS 9-10) — 100 QUESTIONS (Q1 - Q100)';

let juniorIdx = orig.indexOf(juniorMarker);
if (juniorIdx === -1) {
  juniorIdx = orig.indexOf(juniorMarkerLF);
}

if (juniorIdx === -1) {
  console.error('Junior marker not found!');
  process.exit(1);
}

const header = orig.substring(0, optIdx + optLen);
const juniorAndTail = orig.substring(juniorIdx);

const newContent = header + '\n' + seniorGen + '\n' + juniorAndTail;
fs.writeFileSync('lib/questions.ts', newContent, 'utf8');
console.log('Successfully merged senior questions into lib/questions.ts! New length:', newContent.length);
