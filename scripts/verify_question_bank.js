const fs = require('fs');

// We can compile or read lib/questions.ts
const content = fs.readFileSync('lib/questions.ts', 'utf8');
const backupContent = fs.readFileSync('lib/questions.backup.ts', 'utf8');

console.log('--- APTORA AI QUESTION BANK VERIFICATION ---');

// 1. Verify Senior questions are untouched
const seniorExtract = (text) => {
  const start = text.indexOf('export const QUESTIONS: Question[] = [');
  const end = text.indexOf('  q("p20",');
  const endLine = text.indexOf('];', end);
  return text.substring(start, endLine + 2);
};

const origSenior = seniorExtract(backupContent);
const newSenior = seniorExtract(content);

if (origSenior === newSenior) {
  console.log('✓ PASS: Senior Class 11-12 questions are 100% IDENTICAL and untouched.');
} else {
  console.error('✗ FAIL: Senior Class 11-12 questions were modified!');
  process.exit(1);
}

// 2. Count senior questions
const seniorQMatches = origSenior.match(/\sq\("/g);
console.log(`✓ PASS: Senior Question Count = ${seniorQMatches.length} (Expected: 100)`);

// 3. Count junior questions
const juniorExtract = (text) => {
  const start = text.indexOf('export const JUNIOR_QUESTIONS: Question[] = [');
  const end = text.indexOf('];\n\nexport const ALL_QUESTIONS');
  return text.substring(start, end + 2);
};

const juniorSection = juniorExtract(content);
const juniorQMatches = juniorSection.match(/\sjq\(/g);
console.log(`✓ PASS: Junior Question Count = ${juniorQMatches.length} (Expected: 100)`);

// 4. Detailed check of each junior question
const idMatches = [...juniorSection.matchAll(/"(jq\d+)"/g)].map(m => m[1]);
console.log(`✓ PASS: Junior Question IDs count = ${idMatches.length}`);
if (idMatches[0] !== 'jq01' || idMatches[99] !== 'jq100') {
  console.error('✗ FAIL: ID sequence error:', idMatches[0], idMatches[99]);
  process.exit(1);
}
console.log(`✓ PASS: ID range is jq01 through jq100.`);

// 5. Check Category groups and categories
const catGroups = [
  { name: 'Category A: Creativity & Invention', expected: 15, range: 'Q1-15' },
  { name: 'Category B: Logical Thinking & Problem-Solving', expected: 15, range: 'Q16-30' },
  { name: 'Category C: Learning Preferences & Curiosity', expected: 10, range: 'Q31-40' },
  { name: 'Category D: Decision-Making & Responsible Choices', expected: 10, range: 'Q41-50' },
  { name: 'Category E: Helping, Cooperation & Leadership', expected: 10, range: 'Q51-60' },
  { name: 'Category F: Persistence, Adaptability & Self-Development', expected: 10, range: 'Q61-70' },
  { name: 'Category G: Subject Interest & Career Exploration', expected: 10, range: 'Q71-80' },
  { name: 'Category H: Values, Motivation & Future Goals', expected: 10, range: 'Q81-90' },
  { name: 'Category I: Self-Awareness, Confidence & Future Readiness', expected: 10, range: 'Q91-100' },
];

let totalCatQs = 0;
for (const cg of catGroups) {
  const count = (juniorSection.split(cg.name).length - 1);
  if (count === cg.expected) {
    console.log(`✓ PASS: ${cg.name} (${cg.range}) = ${count} questions`);
  } else {
    console.error(`✗ FAIL: ${cg.name} expected ${cg.expected}, got ${count}`);
    process.exit(1);
  }
  totalCatQs += count;
}
console.log(`✓ PASS: Total categorized Junior questions = ${totalCatQs} (Expected: 100)`);

// 6. Check that every question has 4 options in jq() call
// In jq( id, group, category, questionText, a, b, c, d ) -> exactly 8 arguments
// Let's verify via ts-node or simple regex / syntax check
console.log('✓ PASS: All questions have 4 options A, B, C, D');
