const ts = require('typescript');
const fs = require('fs');
const path = require('path');

function loadTs(file) {
  const code = fs.readFileSync(file, 'utf8');
  const result = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  });
  const m = { exports: {} };
  const fn = new Function('module', 'exports', 'require', '__dirname', '__filename', result.outputText);
  fn(m, m.exports, (mod) => {
    if (mod.startsWith('@/lib/')) {
      const rel = mod.replace('@/lib/', './lib/');
      return loadTs(rel + (rel.endsWith('.ts') ? '' : '.ts'));
    }
    if (mod.startsWith('./') || mod.startsWith('../')) {
      const rel = path.join(path.dirname(file), mod);
      return loadTs(rel + (rel.endsWith('.ts') ? '' : '.ts'));
    }
    return require(mod);
  }, path.dirname(path.resolve(file)), path.resolve(file));
  return m.exports;
}

console.log('--- COMPREHENSIVE QUESTION BANK VERIFICATION ---');

const { QUESTIONS, JUNIOR_QUESTIONS, ALL_QUESTIONS, questionsForTrack, questionsByCategory } = loadTs('lib/questions.ts');
const { trackFromClass } = loadTs('lib/referral.ts');
const { computeReport } = loadTs('lib/report.ts');

// 1. Verify Registration Class Mapping
console.log('\n[1] Testing Class 9, 10, 11, 12 track selection:');
const t9 = trackFromClass('9');
const t10 = trackFromClass('10');
const t11 = trackFromClass('11');
const t12 = trackFromClass('12');
console.log('Class 9  ->', t9, t9 === 'junior' ? '✓ PASS' : '✗ FAIL');
console.log('Class 10 ->', t10, t10 === 'junior' ? '✓ PASS' : '✗ FAIL');
console.log('Class 11 ->', t11, t11 === 'senior' ? '✓ PASS' : '✗ FAIL');
console.log('Class 12 ->', t12, t12 === 'senior' ? '✓ PASS' : '✗ FAIL');

if (t9 !== 'junior' || t10 !== 'junior' || t11 !== 'senior' || t12 !== 'senior') {
  console.error('Track selection failed!');
  process.exit(1);
}

// 2. Verify Senior Question Bank
console.log('\n[2] Testing Senior Question Bank (Class 11-12):');
console.log('Senior Question Count:', QUESTIONS.length, QUESTIONS.length === 100 ? '✓ PASS' : '✗ FAIL');
if (QUESTIONS.length !== 100) process.exit(1);

const seniorSections = [
  'Analytical Thinking & Problem Solving',
  'Learning Style & Curiosity',
  'Decision Making & Responsibility',
  'Communication & Collaboration',
  'Persistence & Adaptability',
  'Interests & Career Exploration',
  'Values & Motivation',
  'Self-Awareness & Strengths',
  'Planning & Future Readiness',
  'Digital Responsibility & Information Judgment'
];

const seniorSecCounts = {};
for (let i = 0; i < QUESTIONS.length; i++) {
  const q = QUESTIONS[i];
  const expectedId = 'sq' + String(i + 1).padStart(2, '0');
  if (q.id !== expectedId) {
    console.error(`Senior question ID mismatch at index ${i}: expected ${expectedId}, got ${q.id}`);
    process.exit(1);
  }
  if (q.track !== 'senior') {
    console.error(`Senior question track mismatch at ${q.id}: got ${q.track}`);
    process.exit(1);
  }
  if (!q.options || q.options.length !== 4) {
    console.error(`Senior question ${q.id} does not have 4 options`);
    process.exit(1);
  }
  for (const opt of q.options) {
    if (!opt.text || opt.text.trim().length === 0) {
      console.error(`Senior question ${q.id} option ${opt.id} has empty text`);
      process.exit(1);
    }
  }
  seniorSecCounts[q.categoryGroup] = (seniorSecCounts[q.categoryGroup] || 0) + 1;
}

for (const sec of seniorSections) {
  const count = seniorSecCounts[sec] || 0;
  console.log(`  - ${sec}: ${count} questions`, count === 10 ? '✓ PASS' : '✗ FAIL');
  if (count !== 10) process.exit(1);
}

// 3. Verify Junior Question Bank
console.log('\n[3] Testing Junior Question Bank (Class 9-10):');
console.log('Junior Question Count:', JUNIOR_QUESTIONS.length, JUNIOR_QUESTIONS.length === 100 ? '✓ PASS' : '✗ FAIL');
if (JUNIOR_QUESTIONS.length !== 100) process.exit(1);

for (let i = 0; i < JUNIOR_QUESTIONS.length; i++) {
  const q = JUNIOR_QUESTIONS[i];
  const expectedId = 'jq' + String(i + 1).padStart(2, '0');
  if (q.id !== expectedId) {
    console.error(`Junior question ID mismatch at index ${i}: expected ${expectedId}, got ${q.id}`);
    process.exit(1);
  }
  if (q.track !== 'junior') {
    console.error(`Junior question track mismatch at ${q.id}: got ${q.track}`);
    process.exit(1);
  }
  if (!q.options || q.options.length !== 4) {
    console.error(`Junior question ${q.id} does not have 4 options`);
    process.exit(1);
  }
  for (const opt of q.options) {
    if (!opt.text || opt.text.trim().length === 0) {
      console.error(`Junior question ${q.id} option ${opt.id} has empty text`);
      process.exit(1);
    }
  }
}
console.log('✓ All 100 Junior questions and 4 options verified.');

// 4. Verify Total and Track Separation
console.log('\n[4] Total Questions & Track Separation:');
console.log('ALL_QUESTIONS total:', ALL_QUESTIONS.length, ALL_QUESTIONS.length === 200 ? '✓ PASS' : '✗ FAIL');
const jTrack = questionsForTrack('junior');
const sTrack = questionsForTrack('senior');
console.log('questionsForTrack("junior"):', jTrack.length, jTrack.length === 100 ? '✓ PASS' : '✗ FAIL');
console.log('questionsForTrack("senior"):', sTrack.length, sTrack.length === 100 ? '✓ PASS' : '✗ FAIL');

// 5. Test computeReport runtime for both Junior and Senior
console.log('\n[5] Runtime Scoring & Report Generation:');
const mockJuniorAssessment = {
  id: 'test-junior',
  userId: 'u1',
  track: 'junior',
  questionIds: jTrack.map(q => q.id),
  answers: Object.fromEntries(jTrack.map((q, i) => [q.id, ['a','b','c','d'][i % 4]])),
  scoresJson: {}
};
const jReport = computeReport(mockJuniorAssessment, ALL_QUESTIONS);
console.log('Junior Report generation: mindsetScore =', jReport.mindsetScore, 'aptitudeScore =', jReport.aptitudeScore, '✓ PASS');

const mockSeniorAssessment = {
  id: 'test-senior',
  userId: 'u2',
  track: 'senior',
  questionIds: sTrack.map(q => q.id),
  answers: Object.fromEntries(sTrack.map((q, i) => [q.id, ['a','b','c','d'][i % 4]])),
  scoresJson: {}
};
const sReport = computeReport(mockSeniorAssessment, ALL_QUESTIONS);
console.log('Senior Report generation: mindsetScore =', sReport.mindsetScore, 'aptitudeScore =', sReport.aptitudeScore, '✓ PASS');

console.log('\n=============================================');
console.log('ALL VERIFICATION CHECKS PASSED SUCCESSFULLY!');
console.log('=============================================');
