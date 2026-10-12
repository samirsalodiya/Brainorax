const path = require('path');

// Test importing TypeScript modules via require / esbuild or transpile
const ts = require('typescript');
const fs = require('fs');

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
    return require(mod);
  }, path.dirname(path.resolve(file)), path.resolve(file));
  return m.exports;
}

console.log('Loading lib/questions.ts...');
const questionsMod = loadTs('lib/questions.ts');
const { JUNIOR_QUESTIONS, QUESTIONS, questionsForTrack, questionsByCategory, ALL_QUESTIONS } = questionsMod;

console.log('JUNIOR_QUESTIONS count:', JUNIOR_QUESTIONS.length);
console.log('QUESTIONS count:', QUESTIONS.length);
console.log('ALL_QUESTIONS count:', ALL_QUESTIONS.length);

const juniorTrackQs = questionsForTrack('junior');
console.log('questionsForTrack("junior") count:', juniorTrackQs.length);

if (juniorTrackQs.length !== 100) {
  console.error('FAIL: Expected 100 junior questions, got', juniorTrackQs.length);
  process.exit(1);
}

// Check options
for (let i = 0; i < juniorTrackQs.length; i++) {
  const q = juniorTrackQs[i];
  if (!q.options || q.options.length !== 4) {
    console.error(`FAIL: Question ${q.id} does not have 4 options`);
    process.exit(1);
  }
  const ids = q.options.map(o => o.id).join(',');
  if (ids !== 'a,b,c,d') {
    console.error(`FAIL: Question ${q.id} options are not a,b,c,d: ${ids}`);
    process.exit(1);
  }
}
console.log('✓ All 100 junior questions have 4 options (a, b, c, d).');

// Test report calculation
console.log('Loading lib/report.ts...');
const reportMod = loadTs('lib/report.ts');
const { computeReport } = reportMod;

// Create mock junior assessment
const mockAssessment = {
  id: 'test-junior-assessment',
  userId: 'test-user',
  track: 'junior',
  questionIds: juniorTrackQs.map(q => q.id),
  answers: {},
  scoresJson: {}
};

// Fill in random answers
const optChoices = ['a', 'b', 'c', 'd'];
juniorTrackQs.forEach((q, idx) => {
  mockAssessment.answers[q.id] = optChoices[idx % 4];
});

console.log('Computing report for mock assessment...');
const report = computeReport(mockAssessment, ALL_QUESTIONS);
console.log('✓ computeReport succeeded without throwing!');
console.log('Generated report overview:', {
  mindsetScore: report.mindsetScore,
  aptitudeScore: report.aptitudeScore,
  recommendedStream: report.recommendedStream,
  topCareersCount: report.topCareers?.length
});

console.log('--- ALL RUNTIME CHECKS PASSED ---');
