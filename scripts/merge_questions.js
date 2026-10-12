const fs = require('fs');

const orig = fs.readFileSync('lib/questions.ts', 'utf8');
const juniorGen = fs.readFileSync('scripts/junior_questions_gen.ts', 'utf8');

const seniorEndMarker = '  q("p20", "I would rather build something new than copy a template.", "टेम्पलेट कॉपी से नया बनाना बेहतर लगता है।", "personality", L4({ artistic: 2, enterprising: 3, curiosity: 2 })),\r\n];';
const seniorEndMarkerLF = '  q("p20", "I would rather build something new than copy a template.", "टेम्पलेट कॉपी से नया बनाना बेहतर लगता है।", "personality", L4({ artistic: 2, enterprising: 3, curiosity: 2 })),\n];';

let seniorEndIdx = orig.indexOf(seniorEndMarker);
let markerLen = seniorEndMarker.length;
if (seniorEndIdx === -1) {
  seniorEndIdx = orig.indexOf(seniorEndMarkerLF);
  markerLen = seniorEndMarkerLF.length;
}

if (seniorEndIdx === -1) {
  console.error('Senior marker not found!');
  process.exit(1);
}

const tailMarker = 'export const ALL_QUESTIONS: Question[] = [...QUESTIONS, ...JUNIOR_QUESTIONS];';
const tailIdx = orig.indexOf(tailMarker);
if (tailIdx === -1) {
  console.error('Tail marker not found!');
  process.exit(1);
}

const head = orig.substring(0, seniorEndIdx + markerLen);
const tail = orig.substring(tailIdx);

const newQuestionsTs = head + '\n\n' + juniorGen + '\n' + tail;
fs.writeFileSync('lib/questions.ts', newQuestionsTs, 'utf8');
console.log('Successfully updated lib/questions.ts! Total length:', newQuestionsTs.length);
