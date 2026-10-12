const fs = require('fs');
const path = require('path');

// ============================================================================
// APTORA AI — PROFESSIONAL PSYCHOMETRIC OPTION SCORING MATRIX
// Track 1: Junior (Class 9-10) — jq01 to jq100 (9 Categories)
// Track 2: Senior (Class 11-12) — sq01 to sq100 (10 Sections)
// Dimensions (12):
// - RIASEC: realistic, investigative, artistic, social, enterprising, conventional
// - Aptitude: logical, numerical, linguistic
// - Mindset/Personality: growth, grit, curiosity
// Score scale: 1 to 4 points per dimension.
// Contrast principle: Primary trait = 4, Secondary = 2-3, Alternative traits = 1.
// ============================================================================

const JUNIOR_MATRIX = {};
const SENIOR_MATRIX = {};

// Helper to construct 4 options for a multi-trait comparison question
function m4(primaryA, primaryB, primaryC, primaryD) {
  // primary format: { trait: string, weight?: number, secondary?: string, secWeight?: number }
  const traits = [primaryA.trait, primaryB.trait, primaryC.trait, primaryD.trait];
  const build = (item) => {
    const res = {};
    // assign primary
    res[item.trait] = item.weight || 4;
    // assign secondary if present
    if (item.secondary) {
      res[item.secondary] = item.secWeight || 3;
    }
    // assign contrast 1 to other compared traits
    for (const t of traits) {
      if (res[t] === undefined) {
        res[t] = 1;
      }
    }
    return res;
  };
  return {
    a: build(primaryA),
    b: build(primaryB),
    c: build(primaryC),
    d: build(primaryD),
  };
}

// Helper to construct a single/dual scale level question (Likert/ordinal scenario)
function lvl(trait, secTrait = null) {
  return {
    a: secTrait ? { [trait]: 4, [secTrait]: 4 } : { [trait]: 4 },
    b: secTrait ? { [trait]: 3, [secTrait]: 3 } : { [trait]: 3 },
    c: secTrait ? { [trait]: 2, [secTrait]: 2 } : { [trait]: 2 },
    d: secTrait ? { [trait]: 1, [secTrait]: 1 } : { [trait]: 1 },
  };
}

// Custom 4-option map
function custom(a, b, c, d) {
  return { a, b, c, d };
}

// ============================================================================
// JUNIOR CLASS 9-10 (jq01 - jq100)
// ============================================================================

// --- Category A: Creativity & Invention (jq01 - jq15) ---
JUNIOR_MATRIX['jq01'] = m4(
  { trait: 'conventional', secondary: 'linguistic' }, // chart info
  { trait: 'realistic', secondary: 'realistic' },        // demo
  { trait: 'social', secondary: 'enterprising' },     // routine with students
  { trait: 'artistic', secondary: 'linguistic' }      // creative story
);
JUNIOR_MATRIX['jq02'] = m4(
  { trait: 'conventional', secondary: 'realistic' },  // organizer
  { trait: 'artistic', secondary: 'realistic' },      // model
  { trait: 'investigative', secondary: 'logical' },   // disassemble/analyze
  { trait: 'social', secondary: 'enterprising' }      // family ideas
);
JUNIOR_MATRIX['jq03'] = m4(
  { trait: 'logical', secondary: 'numerical' },       // measure space
  { trait: 'realistic', secondary: 'artistic' },      // containers
  { trait: 'social', secondary: 'linguistic' },       // teacher consult
  { trait: 'investigative', secondary: 'realistic' }  // sunlight/water layout
);
JUNIOR_MATRIX['jq04'] = m4(
  { trait: 'linguistic', secondary: 'social' },       // daily examples
  { trait: 'artistic', secondary: 'artistic' },        // visual chart
  { trait: 'realistic', secondary: 'grit' },          // practical demo
  { trait: 'logical', secondary: 'investigative' }    // modular breakdown
);
JUNIOR_MATRIX['jq05'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // observe usage
  { trait: 'conventional', secondary: 'linguistic' }, // signs/reminders
  { trait: 'social', secondary: 'enterprising' },     // student routine
  { trait: 'realistic', secondary: 'investigative' }  // rainwater solutions
);
JUNIOR_MATRIX['jq06'] = m4(
  { trait: 'artistic', secondary: 'artistic' },        // sketch
  { trait: 'conventional', secondary: 'numerical' },  // material list
  { trait: 'investigative', secondary: 'logical' },   // working principle
  { trait: 'realistic', secondary: 'growth' }         // prototype iterate
);
JUNIOR_MATRIX['jq07'] = m4(
  { trait: 'artistic', secondary: 'curiosity' },      // theme & colors
  { trait: 'conventional', secondary: 'linguistic' }, // easy-to-read format
  { trait: 'realistic', secondary: 'grit' },          // reusable materials
  { trait: 'social', secondary: 'enterprising' }      // team coordination
);
JUNIOR_MATRIX['jq08'] = m4(
  { trait: 'logical', secondary: 'conventional' },    // subject-wise
  { trait: 'artistic', secondary: 'conventional' },   // color labels
  { trait: 'conventional', secondary: 'numerical' },  // issue system
  { trait: 'social', secondary: 'linguistic' }        // survey needs
);
JUNIOR_MATRIX['jq09'] = m4(
  { trait: 'artistic', secondary: 'investigative' },  // patterns of leaves
  { trait: 'investigative', secondary: 'logical' },   // compare growth
  { trait: 'artistic', secondary: 'realistic' },      // nature artwork
  { trait: 'social', secondary: 'enterprising' }      // environmental ideas
);
JUNIOR_MATRIX['jq10'] = m4(
  { trait: 'numerical', secondary: 'logical' },       // measure sizes
  { trait: 'artistic', secondary: 'artistic' },        // compartment sketch
  { trait: 'realistic', secondary: 'grit' },          // cardboard sample
  { trait: 'social', secondary: 'enterprising' }      // user feedback
);
JUNIOR_MATRIX['jq11'] = m4(
  { trait: 'linguistic', secondary: 'social' },       // simple language
  { trait: 'conventional', secondary: 'logical' },    // headings/sections
  { trait: 'artistic', secondary: 'artistic' },        // illustrations
  { trait: 'social', secondary: 'growth' }            // peer review
);
JUNIOR_MATRIX['jq12'] = m4(
  { trait: 'conventional', secondary: 'logical' },    // arrange by need
  { trait: 'realistic', secondary: 'curiosity' },     // lighting/comfort
  { trait: 'realistic', secondary: 'artistic' },      // DIY organizer
  { trait: 'investigative', secondary: 'growth' }     // observe routine
);
JUNIOR_MATRIX['jq13'] = m4(
  { trait: 'investigative', secondary: 'social' },    // short survey
  { trait: 'conventional', secondary: 'numerical' },  // schedule/plan
  { trait: 'artistic', secondary: 'linguistic' },     // poster
  { trait: 'enterprising', secondary: 'social' }      // volunteer leadership
);
JUNIOR_MATRIX['jq14'] = m4(
  { trait: 'artistic', secondary: 'logical' },        // diagram steps
  { trait: 'numerical', secondary: 'conventional' },  // table/chart
  { trait: 'realistic', secondary: 'grit' },          // live demo
  { trait: 'linguistic', secondary: 'investigative' } // explain & Q&A
);
JUNIOR_MATRIX['jq15'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // observe reasons
  { trait: 'social', secondary: 'linguistic' },       // interview people
  { trait: 'realistic', secondary: 'artistic' },      // sample solution
  { trait: 'enterprising', secondary: 'logical' }     // compare options
);

// --- Category B: Logical Thinking & Problem-Solving (jq16 - jq30) ---
JUNIOR_MATRIX['jq16'] = m4(
  { trait: 'logical', secondary: 'enterprising' },    // urgency vs importance
  { trait: 'conventional', secondary: 'logical' },    // step-by-step sequence
  { trait: 'social', secondary: 'linguistic' },       // confirm requirements
  { trait: 'numerical', secondary: 'grit' }           // time estimation
);
JUNIOR_MATRIX['jq17'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // design & support points
  { trait: 'curiosity', secondary: 'realistic' },     // fold alternative
  { trait: 'investigative', secondary: 'growth' },    // incremental tests
  { trait: 'social', secondary: 'linguistic' }        // consult teacher
);
JUNIOR_MATRIX['jq18'] = m4(
  { trait: 'investigative', secondary: 'numerical' }, // plant water needs
  { trait: 'conventional', secondary: 'social' },     // rotating schedule
  { trait: 'conventional', secondary: 'numerical' },  // completion tracker
  { trait: 'social', secondary: 'enterprising' }      // team consensus
);
JUNIOR_MATRIX['jq19'] = m4(
  { trait: 'logical', secondary: 'conventional' },    // categories
  { trait: 'investigative', secondary: 'logical' },   // similarities/diffs
  { trait: 'artistic', secondary: 'artistic' },        // pattern chart
  { trait: 'conventional', secondary: 'numerical' }   // verify data
);
JUNIOR_MATRIX['jq20'] = m4(
  { trait: 'logical', secondary: 'enterprising' },    // critical steps
  { trait: 'enterprising', secondary: 'social' },     // divide work
  { trait: 'conventional', secondary: 'numerical' },  // time-boxed plan
  { trait: 'growth', secondary: 'grit' }              // adaptive re-plan
);
JUNIOR_MATRIX['jq21'] = m4(
  { trait: 'logical', secondary: 'conventional' },    // sequence dependencies
  { trait: 'enterprising', secondary: 'social' },     // strength-based roles
  { trait: 'conventional', secondary: 'numerical' },  // timeline & timer
  { trait: 'social', secondary: 'linguistic' }        // team consensus
);
JUNIOR_MATRIX['jq22'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // weight distribution
  { trait: 'conventional', secondary: 'realistic' },  // re-sort size/weight
  { trait: 'social', secondary: 'conventional' },     // report authority
  { trait: 'realistic', secondary: 'enterprising' }   // sustainable layout
);
JUNIOR_MATRIX['jq23'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // sunlight/water comparison
  { trait: 'investigative', secondary: 'realistic' }, // soil conditions
  { trait: 'conventional', secondary: 'numerical' },  // growth record log
  { trait: 'social', secondary: 'linguistic' }        // discuss with teacher
);
JUNIOR_MATRIX['jq24'] = m4(
  { trait: 'conventional', secondary: 'logical' },    // task ownership audit
  { trait: 'enterprising', secondary: 'social' },     // reallocate pending
  { trait: 'conventional', secondary: 'numerical' },  // visual tracker
  { trait: 'social', secondary: 'growth' }            // fair adjustment
);
JUNIOR_MATRIX['jq25'] = m4(
  { trait: 'logical', secondary: 'growth' },          // adapt design
  { trait: 'realistic', secondary: 'conventional' },  // simplify parts
  { trait: 'curiosity', secondary: 'artistic' },      // alternative materials
  { trait: 'realistic', secondary: 'grit' }           // small sample test
);
JUNIOR_MATRIX['jq26'] = m4(
  { trait: 'numerical', secondary: 'logical' },       // measure grid space
  { trait: 'social', secondary: 'conventional' },     // headcount & needs
  { trait: 'realistic', secondary: 'conventional' },  // pathways/egress
  { trait: 'enterprising', secondary: 'growth' }      // dry run review
);
JUNIOR_MATRIX['jq27'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // common properties
  { trait: 'conventional', secondary: 'logical' },    // taxonomy rule
  { trait: 'investigative', secondary: 'linguistic' },// contrast attributes
  { trait: 'conventional', secondary: 'numerical' }   // verify grouping
);
JUNIOR_MATRIX['jq28'] = m4(
  { trait: 'conventional', secondary: 'logical' },    // category grouping
  { trait: 'realistic', secondary: 'grit' },          // ergonomic placement
  { trait: 'conventional', secondary: 'numerical' },  // labels & inventory
  { trait: 'growth', secondary: 'curiosity' }         // trial & iterate
);
JUNIOR_MATRIX['jq29'] = m4(
  { trait: 'logical', secondary: 'numerical' },       // plan vs actual
  { trait: 'investigative', secondary: 'logical' },   // root cause
  { trait: 'social', secondary: 'growth' },           // team retrospective
  { trait: 'investigative', secondary: 'growth' }     // single variable test
);
JUNIOR_MATRIX['jq30'] = m4(
  { trait: 'conventional', secondary: 'numerical' },  // resource checklist
  { trait: 'conventional', secondary: 'logical' },    // schedule timeline
  { trait: 'enterprising', secondary: 'growth' },     // contingency plan
  { trait: 'social', secondary: 'enterprising' }      // team coordination
);

// --- Category C: Learning Preferences & Curiosity (jq31 - jq40) ---
JUNIOR_MATRIX['jq31'] = m4(
  { trait: 'logical', secondary: 'linguistic' },      // clear rules/logic
  { trait: 'artistic', secondary: 'artistic' },        // diagram/visual
  { trait: 'realistic', secondary: 'realistic' },        // practical demo
  { trait: 'social', secondary: 'curiosity' }         // discussion/Q&A
);
JUNIOR_MATRIX['jq32'] = m4(
  { trait: 'conventional', secondary: 'linguistic' }, // instructions
  { trait: 'artistic', secondary: 'artistic' },        // watch demo
  { trait: 'realistic', secondary: 'grit' },          // hands-on trial
  { trait: 'social', secondary: 'growth' }            // coach guidance
);
JUNIOR_MATRIX['jq33'] = m4(
  { trait: 'artistic', secondary: 'investigative' },  // shape/surroundings
  { trait: 'investigative', secondary: 'linguistic' },// reliable info
  { trait: 'logical', secondary: 'investigative' },   // contrast flora
  { trait: 'social', secondary: 'conventional' }      // consult expert
);
JUNIOR_MATRIX['jq34'] = m4(
  { trait: 'conventional', secondary: 'grit' },       // basic concepts
  { trait: 'curiosity', secondary: 'investigative' }, // inquiry question list
  { trait: 'realistic', secondary: 'curiosity' },     // practical example
  { trait: 'social', secondary: 'linguistic' }        // teacher discussion
);
JUNIOR_MATRIX['jq35'] = m4(
  { trait: 'linguistic', secondary: 'conventional' }, // short notes
  { trait: 'artistic', secondary: 'artistic' },        // mind map/diagram
  { trait: 'realistic', secondary: 'numerical' },     // practice activities
  { trait: 'social', secondary: 'linguistic' }        // peer teaching
);
JUNIOR_MATRIX['jq36'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // why it happened
  { trait: 'investigative', secondary: 'curiosity' }, // alter conditions
  { trait: 'realistic', secondary: 'enterprising' },  // real-life use
  { trait: 'curiosity', secondary: 'growth' }         // related activity
);
JUNIOR_MATRIX['jq37'] = m4(
  { trait: 'logical', secondary: 'linguistic' },      // conceptual overview
  { trait: 'curiosity', secondary: 'investigative' }, // interesting facts
  { trait: 'realistic', secondary: 'grit' },          // practical use
  { trait: 'artistic', secondary: 'growth' }          // connect interests
);
JUNIOR_MATRIX['jq38'] = m4(
  { trait: 'logical', secondary: 'conventional' },    // review steps
  { trait: 'investigative', secondary: 'logical' },   // compare alternatives
  { trait: 'artistic', secondary: 'growth' },         // diagram notes
  { trait: 'social', secondary: 'linguistic' }        // peer explanation
);
JUNIOR_MATRIX['jq39'] = m4(
  { trait: 'curiosity', secondary: 'investigative' }, // curious question
  { trait: 'realistic', secondary: 'social' },        // real-world daily life
  { trait: 'realistic', secondary: 'grit' },          // build/test project
  { trait: 'social', secondary: 'enterprising' }      // share ideas
);
JUNIOR_MATRIX['jq40'] = m4(
  { trait: 'numerical', secondary: 'logical' },       // advanced examples
  { trait: 'realistic', secondary: 'realistic' },        // mini-project
  { trait: 'curiosity', secondary: 'investigative' }, // research answers
  { trait: 'social', secondary: 'linguistic' }        // teacher discussion
);

// --- Category D: Decision-Making & Responsible Choices (jq41 - jq50) ---
JUNIOR_MATRIX['jq41'] = m4(
  { trait: 'logical', secondary: 'enterprising' },    // project goal alignment
  { trait: 'social', secondary: 'linguistic' },       // teacher feedback
  { trait: 'social', secondary: 'enterprising' },     // team consensus
  { trait: 'realistic', secondary: 'grit' }           // execution feasibility
);
JUNIOR_MATRIX['jq42'] = m4(
  { trait: 'logical', secondary: 'grit' },            // bite-sized steps
  { trait: 'conventional', secondary: 'linguistic' }, // study examples
  { trait: 'growth', secondary: 'curiosity' },        // trial & learn
  { trait: 'social', secondary: 'linguistic' }        // classmate collaboration
);
JUNIOR_MATRIX['jq43'] = m4(
  { trait: 'growth', secondary: 'enterprising' },     // adapt plan
  { trait: 'investigative', secondary: 'logical' },   // diagnose failure
  { trait: 'social', secondary: 'linguistic' },       // trusted advisor
  { trait: 'grit', secondary: 'realistic' }           // salvage viable tasks
);
JUNIOR_MATRIX['jq44'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // pros & cons audit
  { trait: 'artistic', secondary: 'enterprising' },   // third creative option
  { trait: 'conventional', secondary: 'enterprising' },// goal criteria
  { trait: 'social', secondary: 'linguistic' }        // empathetic voice
);
JUNIOR_MATRIX['jq45'] = m4(
  { trait: 'investigative', secondary: 'growth' },    // try both & compare
  { trait: 'growth', secondary: 'logical' },          // metacognitive fit
  { trait: 'social', secondary: 'linguistic' },       // mentor advice
  { trait: 'conventional', secondary: 'grit' }        // habit consistency
);
JUNIOR_MATRIX['jq46'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // step error analysis
  { trait: 'growth', secondary: 'curiosity' },        // try second solution
  { trait: 'social', secondary: 'growth' },           // feedback loop
  { trait: 'logical', secondary: 'grit' }             // modular breakdown
);
JUNIOR_MATRIX['jq47'] = m4(
  { trait: 'logical', secondary: 'enterprising' },    // priority matrix
  { trait: 'conventional', secondary: 'numerical' },  // schedule time
  { trait: 'conventional', secondary: 'grit' },       // deadline queue
  { trait: 'growth', secondary: 'grit' }              // step-by-step
);
JUNIOR_MATRIX['jq48'] = m4(
  { trait: 'investigative', secondary: 'linguistic' },// reliable info
  { trait: 'realistic', secondary: 'curiosity' },     // micro activity trial
  { trait: 'social', secondary: 'linguistic' },       // senior/teacher interview
  { trait: 'logical', secondary: 'growth' }           // SWOT comparison
);
JUNIOR_MATRIX['jq49'] = m4(
  { trait: 'logical', secondary: 'growth' },          // self-diagnose
  { trait: 'investigative', secondary: 'conventional' },// domain expert
  { trait: 'social', secondary: 'linguistic' },       // teacher help
  { trait: 'social', secondary: 'enterprising' }      // classmate pair
);
JUNIOR_MATRIX['jq50'] = m4(
  { trait: 'growth', secondary: 'logical' },          // long-term trajectory
  { trait: 'enterprising', secondary: 'conventional' },// situational goal
  { trait: 'curiosity', secondary: 'growth' },        // deep learning option
  { trait: 'realistic', secondary: 'conventional' }   // pragmatic choice
);

// --- Category E: Helping, Cooperation & Leadership (jq51 - jq60) ---
JUNIOR_MATRIX['jq51'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // quiet member inclusion
  { trait: 'enterprising', secondary: 'social' },     // team ground rules
  { trait: 'social', secondary: 'growth' },           // private check-in
  { trait: 'conventional', secondary: 'enterprising' } // role rotation
);
JUNIOR_MATRIX['jq52'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // understand struggle
  { trait: 'linguistic', secondary: 'social' },       // explain with examples
  { trait: 'conventional', secondary: 'growth' },     // share study notes
  { trait: 'social', secondary: 'growth' }            // encourage practice
);
JUNIOR_MATRIX['jq53'] = m4(
  { trait: 'enterprising', secondary: 'social' },     // step up to lead
  { trait: 'social', secondary: 'linguistic' },       // group discussion
  { trait: 'conventional', secondary: 'enterprising' },// clear roadmap
  { trait: 'social', secondary: 'enterprising' }      // co-lead pair
);
JUNIOR_MATRIX['jq54'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // mediate dispute
  { trait: 'logical', secondary: 'conventional' },    // objective voting
  { trait: 'enterprising', secondary: 'social' },     // project compromise
  { trait: 'social', secondary: 'growth' }            // listen to all
);
JUNIOR_MATRIX['jq55'] = m4(
  { trait: 'social', secondary: 'growth' },           // welcome new student
  { trait: 'linguistic', secondary: 'social' },       // introduce to group
  { trait: 'conventional', secondary: 'social' },     // explain class routine
  { trait: 'social', secondary: 'enterprising' }      // pair up for activities
);
JUNIOR_MATRIX['jq56'] = m4(
  { trait: 'enterprising', secondary: 'social' },     // keep group focused
  { trait: 'conventional', secondary: 'grit' },       // check time milestones
  { trait: 'social', secondary: 'linguistic' },       // gentle reminder
  { trait: 'logical', secondary: 'enterprising' }     // split work further
);
JUNIOR_MATRIX['jq57'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // praise team member
  { trait: 'enterprising', secondary: 'social' },     // public recognition
  { trait: 'social', secondary: 'growth' },           // thank you note
  { trait: 'enterprising', secondary: 'growth' }      // celebrate milestone
);
JUNIOR_MATRIX['jq58'] = m4(
  { trait: 'social', secondary: 'growth' },           // support peer with low marks
  { trait: 'social', secondary: 'linguistic' },       // listen without judging
  { trait: 'conventional', secondary: 'grit' },       // study together
  { trait: 'growth', secondary: 'social' }            // share revision tips
);
JUNIOR_MATRIX['jq59'] = m4(
  { trait: 'enterprising', secondary: 'social' },     // volunteer leader
  { trait: 'conventional', secondary: 'numerical' },  // logistics coordinator
  { trait: 'social', secondary: 'linguistic' },       // participant guide
  { trait: 'realistic', secondary: 'grit' }           // setup & physical help
);
JUNIOR_MATRIX['jq60'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // resolve misunderstanding
  { trait: 'growth', secondary: 'social' },           // own one's mistake
  { trait: 'logical', secondary: 'linguistic' },      // clear communication
  { trait: 'social', secondary: 'enterprising' }      // restore team harmony
);

// --- Category F: Persistence, Adaptability & Self-Development (jq61 - jq70) ---
JUNIOR_MATRIX['jq61'] = lvl('grit', 'growth');
JUNIOR_MATRIX['jq62'] = lvl('growth', 'logical');
JUNIOR_MATRIX['jq63'] = lvl('grit', 'conventional');
JUNIOR_MATRIX['jq64'] = lvl('growth', 'curiosity');
JUNIOR_MATRIX['jq65'] = lvl('grit', 'growth');
JUNIOR_MATRIX['jq66'] = lvl('growth', 'conventional');
JUNIOR_MATRIX['jq67'] = lvl('grit', 'growth');
JUNIOR_MATRIX['jq68'] = lvl('growth', 'social');
JUNIOR_MATRIX['jq69'] = lvl('grit', 'conventional');
JUNIOR_MATRIX['jq70'] = lvl('growth', 'grit');

// --- Category G: Subject Interest & Career Exploration (jq71 - jq80) ---
JUNIOR_MATRIX['jq71'] = m4(
  { trait: 'investigative', secondary: 'curiosity' }, // observe nature changes (Science/Bio)
  { trait: 'investigative', secondary: 'logical' },   // research reasons (Science)
  { trait: 'realistic', secondary: 'realistic' },     // practical solution (Diploma/Tech)
  { trait: 'artistic', secondary: 'linguistic' }      // pictures/notes (Arts/Design)
);
JUNIOR_MATRIX['jq72'] = m4(
  { trait: 'numerical', secondary: 'logical' },       // numbers & logic (PCM/Commerce)
  { trait: 'artistic', secondary: 'linguistic' },     // design & writing (Arts/Creative)
  { trait: 'realistic', secondary: 'investigative' }, // hands-on experiment (Tech/Diploma)
  { trait: 'social', secondary: 'enterprising' }      // organizing/helping (Humanities/Biz)
);
JUNIOR_MATRIX['jq73'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // talk to people (Humanities/Social)
  { trait: 'investigative', secondary: 'numerical' }, // data patterns (Science/Commerce)
  { trait: 'realistic', secondary: 'artistic' },      // practical model (Design/Diploma)
  { trait: 'linguistic', secondary: 'conventional' }  // report/chart (Commerce/Admin)
);
JUNIOR_MATRIX['jq74'] = m4(
  { trait: 'conventional', secondary: 'numerical' },  // schedule & plan (Commerce/Finance)
  { trait: 'artistic', secondary: 'artistic' },        // poster & decoration (Creative/Media)
  { trait: 'realistic', secondary: 'grit' },          // equipment & setup (Diploma/Tech)
  { trait: 'social', secondary: 'enterprising' }      // coordination (Humanities/Management)
);
JUNIOR_MATRIX['jq75'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // rules & logic (PCM/Engineering)
  { trait: 'realistic', secondary: 'investigative' }, // real experiment (PCB/Diploma)
  { trait: 'social', secondary: 'linguistic' },       // discussion & doubts (Arts/Law)
  { trait: 'artistic', secondary: 'conventional' }    // diagram summary (Design/Commerce)
);
JUNIOR_MATRIX['jq76'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // scientific reasons (PCB/PCM)
  { trait: 'artistic', secondary: 'curiosity' },      // design & new ideas (Design/Media)
  { trait: 'numerical', secondary: 'conventional' },  // planning & calculations (Commerce/CA)
  { trait: 'social', secondary: 'linguistic' }        // helping people (Healthcare/Public Service)
);
JUNIOR_MATRIX['jq77'] = m4(
  { trait: 'investigative', secondary: 'curiosity' }, // genuine interest (Science)
  { trait: 'realistic', secondary: 'conventional' },  // performance in activities (Diploma)
  { trait: 'enterprising', secondary: 'numerical' },  // courses & career links (Commerce)
  { trait: 'social', secondary: 'growth' }            // counselor guidance (Humanities)
);
JUNIOR_MATRIX['jq78'] = m4(
  { trait: 'investigative', secondary: 'curiosity' }, // research question (Science/Research)
  { trait: 'conventional', secondary: 'numerical' },  // organize survey (Commerce/Data)
  { trait: 'artistic', secondary: 'artistic' },        // visual model (Design/Arts)
  { trait: 'linguistic', secondary: 'social' }        // discuss conclusions (Law/Humanities)
);
JUNIOR_MATRIX['jq79'] = m4(
  { trait: 'realistic', secondary: 'investigative' }, // solve real problem (Tech/Engineering)
  { trait: 'artistic', secondary: 'realistic' },      // build & design (Creative/Design)
  { trait: 'conventional', secondary: 'numerical' },  // systematic planning (Commerce/Admin)
  { trait: 'social', secondary: 'enterprising' }      // helping others (Public Service)
);
JUNIOR_MATRIX['jq80'] = m4(
  { trait: 'logical', secondary: 'numerical' },       // logical & systematic (PCM)
  { trait: 'artistic', secondary: 'linguistic' },     // creative design (Creative/Media)
  { trait: 'realistic', secondary: 'investigative' }, // science & technical (Diploma/PCB)
  { trait: 'enterprising', secondary: 'social' }      // communication & leadership (Commerce/Law)
);

// --- Category H: Values, Motivation & Future Goals (jq81 - jq90) ---
JUNIOR_MATRIX['jq81'] = m4(
  { trait: 'growth', secondary: 'grit' },             // self-improvement
  { trait: 'social', secondary: 'linguistic' },       // helping community
  { trait: 'enterprising', secondary: 'numerical' },  // financial stability & success
  { trait: 'investigative', secondary: 'curiosity' }  // discovering new knowledge
);
JUNIOR_MATRIX['jq82'] = lvl('growth', 'grit');
JUNIOR_MATRIX['jq83'] = lvl('grit', 'growth');
JUNIOR_MATRIX['jq84'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // recognize peer's work
  { trait: 'enterprising', secondary: 'social' },     // fair team recognition
  { trait: 'social', secondary: 'growth' },           // offer support
  { trait: 'conventional', secondary: 'enterprising' }// clarify roles
);
JUNIOR_MATRIX['jq85'] = lvl('conventional', 'grit');
JUNIOR_MATRIX['jq86'] = m4(
  { trait: 'realistic', secondary: 'curiosity' },     // try mini activity
  { trait: 'investigative', secondary: 'conventional' },// read basic topics
  { trait: 'social', secondary: 'linguistic' },       // ask teacher
  { trait: 'logical', secondary: 'growth' }           // evaluate strengths
);
JUNIOR_MATRIX['jq87'] = m4(
  { trait: 'logical', secondary: 'enterprising' },    // urgent priority
  { trait: 'conventional', secondary: 'numerical' },  // schedule time
  { trait: 'social', secondary: 'linguistic' },       // transparent communication
  { trait: 'social', secondary: 'enterprising' }      // discuss best impact
);
JUNIOR_MATRIX['jq88'] = lvl('growth', 'grit');
JUNIOR_MATRIX['jq89'] = m4(
  { trait: 'grit', secondary: 'conventional' },       // goal completion
  { trait: 'growth', secondary: 'curiosity' },        // learning & skill growth
  { trait: 'social', secondary: 'enterprising' },     // shared team impact
  { trait: 'growth', secondary: 'grit' }              // craftsmanship & pride
);
JUNIOR_MATRIX['jq90'] = m4(
  { trait: 'growth', secondary: 'grit' },             // skill growth goal
  { trait: 'curiosity', secondary: 'investigative' }, // curiosity exploration goal
  { trait: 'social', secondary: 'enterprising' },     // community service goal
  { trait: 'conventional', secondary: 'logical' }     // practical resource goal
);

// --- Category I: Self-Awareness, Confidence & Future Readiness (jq91 - jq100) ---
JUNIOR_MATRIX['jq91'] = m4(
  { trait: 'growth', secondary: 'curiosity' },        // engagement signal
  { trait: 'social', secondary: 'growth' },           // feedback signal
  { trait: 'logical', secondary: 'investigative' },   // results review
  { trait: 'growth', secondary: 'grit' }              // cross-activity comparison
);
JUNIOR_MATRIX['jq92'] = m4(
  { trait: 'curiosity', secondary: 'investigative' }, // genuine interest
  { trait: 'logical', secondary: 'realistic' },       // reasoning & skills match
  { trait: 'enterprising', secondary: 'conventional' },// future course flexibility
  { trait: 'social', secondary: 'growth' }            // counselor guidance
);
JUNIOR_MATRIX['jq93'] = m4(
  { trait: 'conventional', secondary: 'linguistic' }, // organized outline
  { trait: 'social', secondary: 'grit' },             // small group practice
  { trait: 'artistic', secondary: 'linguistic' },     // visual illustrations
  { trait: 'investigative', secondary: 'logical' }    // subject mastery
);
JUNIOR_MATRIX['jq94'] = m4(
  { trait: 'linguistic', secondary: 'social' },       // teach concept
  { trait: 'enterprising', secondary: 'conventional' },// organize team
  { trait: 'artistic', secondary: 'realistic' },      // creative solution
  { trait: 'social', secondary: 'growth' }            // empathetic help
);
JUNIOR_MATRIX['jq95'] = m4(
  { trait: 'investigative', secondary: 'realistic' }, // day-to-day reality
  { trait: 'conventional', secondary: 'logical' },    // required syllabus
  { trait: 'social', secondary: 'linguistic' },       // talk to practitioner
  { trait: 'curiosity', secondary: 'growth' }         // introductory project
);
JUNIOR_MATRIX['jq96'] = lvl('growth', 'grit');
JUNIOR_MATRIX['jq97'] = m4(
  { trait: 'logical', secondary: 'enterprising' },    // alignment with goal
  { trait: 'investigative', secondary: 'logical' },   // pros & cons comparison
  { trait: 'social', secondary: 'linguistic' },       // trusted guidance
  { trait: 'social', secondary: 'growth' }            // impact on others
);
JUNIOR_MATRIX['jq98'] = m4(
  { trait: 'investigative', secondary: 'curiosity' }, // research project
  { trait: 'artistic', secondary: 'realistic' },      // design & build project
  { trait: 'numerical', secondary: 'logical' },       // data & planning project
  { trait: 'social', secondary: 'enterprising' }      // team & community project
);
JUNIOR_MATRIX['jq99'] = lvl('growth', 'curiosity');
JUNIOR_MATRIX['jq100'] = m4(
  { trait: 'investigative', secondary: 'growth' },    // stream & interests match
  { trait: 'growth', secondary: 'grit' },             // skill development roadmap
  { trait: 'enterprising', secondary: 'conventional' },// course & career options
  { trait: 'logical', secondary: 'growth' }           // holistic step-by-step guidance
);

// ============================================================================
// SENIOR CLASS 11-12 (sq01 - sq100)
// ============================================================================

// --- Section 1: Analytical Thinking & Problem Solving (sq01 - sq10) ---
SENIOR_MATRIX['sq01'] = m4(
  { trait: 'logical', secondary: 'growth' },          // break into smaller parts
  { trait: 'realistic', secondary: 'investigative' }, // find practical example
  { trait: 'social', secondary: 'linguistic' },       // ask teacher/friend
  { trait: 'investigative', secondary: 'curiosity' }  // compare alternative explanations
);
SENIOR_MATRIX['sq02'] = m4(
  { trait: 'conventional', secondary: 'numerical' },  // check data and steps
  { trait: 'logical', secondary: 'investigative' },   // list possible reasons
  { trait: 'social', secondary: 'growth' },           // peer approach review
  { trait: 'growth', secondary: 'curiosity' }         // try new method
);
SENIOR_MATRIX['sq03'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // evidence & logic
  { trait: 'conventional', secondary: 'numerical' },  // time & resources
  { trait: 'investigative', secondary: 'realistic' }, // small trial test
  { trait: 'social', secondary: 'linguistic' }        // expert advice
);
SENIOR_MATRIX['sq04'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // verify primary sources
  { trait: 'conventional', secondary: 'numerical' },  // structured comparison table
  { trait: 'social', secondary: 'linguistic' },       // discuss assumptions
  { trait: 'logical', secondary: 'growth' }           // withhold judgment until verified
);
SENIOR_MATRIX['sq05'] = m4(
  { trait: 'conventional', secondary: 'numerical' },  // income & fixed expenses
  { trait: 'logical', secondary: 'conventional' },    // categorize needs vs wants
  { trait: 'numerical', secondary: 'investigative' }, // historical spending patterns
  { trait: 'enterprising', secondary: 'grit' }        // contingency margin
);
SENIOR_MATRIX['sq06'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // isolate factors
  { trait: 'growth', secondary: 'grit' },             // vary single variable
  { trait: 'social', secondary: 'linguistic' },       // consult mentor
  { trait: 'investigative', secondary: 'curiosity' }  // explore literature
);
SENIOR_MATRIX['sq07'] = m4(
  { trait: 'logical', secondary: 'conventional' },    // priority matrix
  { trait: 'numerical', secondary: 'conventional' },  // quantitative scoring
  { trait: 'enterprising', secondary: 'grit' },       // strategic intuition
  { trait: 'social', secondary: 'linguistic' }        // stakeholder consensus
);
SENIOR_MATRIX['sq08'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // fact-checking methodology
  { trait: 'conventional', secondary: 'logical' },    // criteria checklist
  { trait: 'linguistic', secondary: 'investigative' },// rhetorical analysis
  { trait: 'social', secondary: 'linguistic' }        // peer debate
);
SENIOR_MATRIX['sq09'] = m4(
  { trait: 'numerical', secondary: 'logical' },       // calculate trade-offs
  { trait: 'logical', secondary: 'conventional' },    // decision trees
  { trait: 'enterprising', secondary: 'growth' },     // calculated risk
  { trait: 'social', secondary: 'growth' }            // trusted sounding board
);
SENIOR_MATRIX['sq10'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // post-mortem root cause
  { trait: 'conventional', secondary: 'numerical' },  // process audit
  { trait: 'growth', secondary: 'grit' },             // iterative refinement
  { trait: 'social', secondary: 'linguistic' }        // team retrospective
);

// --- Section 2: Learning Style & Curiosity (sq11 - sq20) ---
SENIOR_MATRIX['sq11'] = m4(
  { trait: 'logical', secondary: 'linguistic' },      // step-by-step explanation
  { trait: 'realistic', secondary: 'realistic' },        // hands-on trial
  { trait: 'realistic', secondary: 'investigative' }, // real-life example
  { trait: 'social', secondary: 'linguistic' }        // discuss with mentor
);
SENIOR_MATRIX['sq12'] = m4(
  { trait: 'curiosity', secondary: 'investigative' }, // deep dive research
  { trait: 'realistic', secondary: 'grit' },          // practical mini project
  { trait: 'linguistic', secondary: 'conventional' }, // comprehensive notes
  { trait: 'social', secondary: 'linguistic' }        // peer study group
);
SENIOR_MATRIX['sq13'] = m4(
  { trait: 'conventional', secondary: 'grit' },       // regular spaced revision
  { trait: 'numerical', secondary: 'logical' },       // practice questions
  { trait: 'linguistic', secondary: 'social' },       // explain in own language
  { trait: 'artistic', secondary: 'conventional' }    // flashcards ya visual notes
);
SENIOR_MATRIX['sq14'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // underlying mechanism
  { trait: 'realistic', secondary: 'enterprising' },  // commercial / tech application
  { trait: 'curiosity', secondary: 'growth' },        // historical development
  { trait: 'social', secondary: 'linguistic' }        // societal impact
);
SENIOR_MATRIX['sq15'] = m4(
  { trait: 'conventional', secondary: 'grit' },       // weekly milestones
  { trait: 'artistic', secondary: 'realistic' },      // prototype ya rough draft
  { trait: 'investigative', secondary: 'logical' },   // research scope
  { trait: 'social', secondary: 'growth' }            // feedback refinement
);
SENIOR_MATRIX['sq16'] = lvl('curiosity', 'investigative');
SENIOR_MATRIX['sq17'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // first principles reasoning
  { trait: 'artistic', secondary: 'artistic' },        // visual analogies
  { trait: 'realistic', secondary: 'realistic' },        // concrete artifacts
  { trait: 'linguistic', secondary: 'social' }        // verbal debate
);
SENIOR_MATRIX['sq18'] = lvl('growth', 'curiosity');
SENIOR_MATRIX['sq19'] = m4(
  { trait: 'curiosity', secondary: 'investigative' }, // multidisciplinary links
  { trait: 'conventional', secondary: 'numerical' },  // domain deep specialization
  { trait: 'realistic', secondary: 'enterprising' },  // industry relevance
  { trait: 'social', secondary: 'linguistic' }        // collaborative research
);
SENIOR_MATRIX['sq20'] = lvl('growth', 'grit');

// --- Section 3: Decision Making & Responsibility (sq21 - sq30) ---
SENIOR_MATRIX['sq21'] = m4(
  { trait: 'conventional', secondary: 'logical' },    // clarify timings & priority
  { trait: 'conventional', secondary: 'numerical' },  // realistic schedule
  { trait: 'social', secondary: 'linguistic' },       // align expectations
  { trait: 'enterprising', secondary: 'growth' }      // negotiate support/buffer
);
SENIOR_MATRIX['sq22'] = lvl('conventional', 'grit');
SENIOR_MATRIX['sq23'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // objective matrix
  { trait: 'enterprising', secondary: 'growth' },     // gut feel & vision
  { trait: 'social', secondary: 'linguistic' },       // mentor advice
  { trait: 'grit', secondary: 'conventional' }        // commitment & follow-through
);
SENIOR_MATRIX['sq24'] = lvl('growth', 'social');
SENIOR_MATRIX['sq25'] = lvl('conventional', 'grit');
SENIOR_MATRIX['sq26'] = m4(
  { trait: 'enterprising', secondary: 'logical' },    // strategic trade-off
  { trait: 'conventional', secondary: 'grit' },       // process adherence
  { trait: 'social', secondary: 'growth' },           // group well-being
  { trait: 'growth', secondary: 'curiosity' }         // exploration priority
);
SENIOR_MATRIX['sq27'] = lvl('grit', 'growth');
SENIOR_MATRIX['sq28'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // gather more data
  { trait: 'enterprising', secondary: 'grit' },       // make call under uncertainty
  { trait: 'social', secondary: 'linguistic' },       // consult stakeholders
  { trait: 'growth', secondary: 'enterprising' }      // small reversible test
);
SENIOR_MATRIX['sq29'] = lvl('conventional', 'enterprising');
SENIOR_MATRIX['sq30'] = lvl('growth', 'grit');

// --- Section 4: Communication & Collaboration (sq31 - sq40) ---
SENIOR_MATRIX['sq31'] = m4(
  { trait: 'linguistic', secondary: 'social' },       // summarize both viewpoints
  { trait: 'social', secondary: 'enterprising' },     // identify common ground
  { trait: 'conventional', secondary: 'social' },     // discussion ground rules
  { trait: 'investigative', secondary: 'linguistic' } // neutral clarifying questions
);
SENIOR_MATRIX['sq32'] = m4(
  { trait: 'linguistic', secondary: 'social' },       // simple language & example
  { trait: 'artistic', secondary: 'linguistic' },     // visual / diagram
  { trait: 'social', secondary: 'growth' },           // check understanding
  { trait: 'logical', secondary: 'conventional' }     // main points first
);
SENIOR_MATRIX['sq33'] = m4(
  { trait: 'enterprising', secondary: 'social' },     // lead from front
  { trait: 'social', secondary: 'growth' },           // supportive facilitator
  { trait: 'investigative', secondary: 'logical' },   // subject-matter strategist
  { trait: 'conventional', secondary: 'grit' }        // operations & deadlines
);
SENIOR_MATRIX['sq34'] = m4(
  { trait: 'social', secondary: 'growth' },           // ask specific example
  { trait: 'logical', secondary: 'conventional' },    // improve structure & message
  { trait: 'grit', secondary: 'social' },             // practice & review
  { trait: 'artistic', secondary: 'linguistic' }      // visuals & tailored language
);
SENIOR_MATRIX['sq35'] = m4(
  { trait: 'linguistic', secondary: 'artistic' },     // compelling storytelling
  { trait: 'logical', secondary: 'numerical' },       // data & evidence presentation
  { trait: 'social', secondary: 'linguistic' },       // audience interaction
  { trait: 'artistic', secondary: 'artistic' }         // elegant visuals & slidecraft
);
SENIOR_MATRIX['sq36'] = lvl('social', 'growth');
SENIOR_MATRIX['sq37'] = lvl('social', 'enterprising');
SENIOR_MATRIX['sq38'] = m4(
  { trait: 'linguistic', secondary: 'social' },       // written briefs
  { trait: 'social', secondary: 'linguistic' },       // 1-on-1 dialogue
  { trait: 'conventional', secondary: 'logical' },    // process charts
  { trait: 'enterprising', secondary: 'social' }      // team standup meeting
);
SENIOR_MATRIX['sq39'] = lvl('growth', 'social');
SENIOR_MATRIX['sq40'] = lvl('social', 'enterprising');

// --- Section 5: Persistence & Adaptability (sq41 - sq50) ---
SENIOR_MATRIX['sq41'] = lvl('growth', 'logical');
SENIOR_MATRIX['sq42'] = lvl('grit', 'growth');
SENIOR_MATRIX['sq43'] = lvl('growth', 'enterprising');
SENIOR_MATRIX['sq44'] = lvl('grit', 'conventional');
SENIOR_MATRIX['sq45'] = lvl('growth', 'grit');
SENIOR_MATRIX['sq46'] = lvl('grit', 'growth');
SENIOR_MATRIX['sq47'] = lvl('growth', 'realistic');
SENIOR_MATRIX['sq48'] = lvl('grit', 'growth');
SENIOR_MATRIX['sq49'] = lvl('growth', 'curiosity');
SENIOR_MATRIX['sq50'] = lvl('grit', 'conventional');

// --- Section 6: Interests & Career Exploration (sq51 - sq60) ---
SENIOR_MATRIX['sq51'] = m4(
  { trait: 'realistic', secondary: 'curiosity' },     // introductory projects across fields
  { trait: 'social', secondary: 'linguistic' },       // interview professionals
  { trait: 'investigative', secondary: 'conventional' },// compare academic courses
  { trait: 'conventional', secondary: 'growth' }      // personal interest inventory log
);
SENIOR_MATRIX['sq52'] = m4(
  { trait: 'social', secondary: 'realistic' },        // job shadowing
  { trait: 'investigative', secondary: 'linguistic' },// research verified data
  { trait: 'realistic', secondary: 'grit' },          // beginner hands-on project
  { trait: 'conventional', secondary: 'logical' }     // map syllabus & prerequisites
);
SENIOR_MATRIX['sq53'] = m4(
  { trait: 'linguistic', secondary: 'enterprising' }, // articulate strengths to family
  { trait: 'social', secondary: 'growth' },           // listen to family concerns
  { trait: 'conventional', secondary: 'numerical' },  // cost & ROI path evidence
  { trait: 'social', secondary: 'linguistic' }        // professional career counselor
);
SENIOR_MATRIX['sq54'] = m4(
  { trait: 'artistic', secondary: 'logical' },        // combine design & engineering
  { trait: 'investigative', secondary: 'artistic' },  // build both project types
  { trait: 'growth', secondary: 'curiosity' },        // identify energizing domains
  { trait: 'conventional', secondary: 'numerical' }   // analyze degree prerequisites
);
SENIOR_MATRIX['sq55'] = m4(
  { trait: 'numerical', secondary: 'investigative' }, // verified salary surveys
  { trait: 'investigative', secondary: 'conventional' },// entry vs senior pay distribution
  { trait: 'conventional', secondary: 'logical' },    // skill barriers & competition
  { trait: 'logical', secondary: 'investigative' }    // cross-source validation
);
SENIOR_MATRIX['sq56'] = m4(
  { trait: 'growth', secondary: 'curiosity' },        // learning velocity
  { trait: 'conventional', secondary: 'enterprising' },// clear role scope
  { trait: 'conventional', secondary: 'realistic' },  // safety, location, stipend
  { trait: 'enterprising', secondary: 'growth' }      // long-term portfolio value
);
SENIOR_MATRIX['sq57'] = m4(
  { trait: 'investigative', secondary: 'linguistic' },// curriculum & pedagogy
  { trait: 'enterprising', secondary: 'growth' },     // career mobility & options
  { trait: 'conventional', secondary: 'numerical' },  // tuition fees & duration
  { trait: 'realistic', secondary: 'curiosity' }      // audit sample lectures
);
SENIOR_MATRIX['sq58'] = m4(
  { trait: 'investigative', secondary: 'conventional' },// parse job postings
  { trait: 'social', secondary: 'linguistic' },       // network with industry practitioners
  { trait: 'realistic', secondary: 'grit' },          // diagnostic starter project
  { trait: 'conventional', secondary: 'numerical' }   // skill development hierarchy
);
SENIOR_MATRIX['sq59'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // primary evidence research
  { trait: 'social', secondary: 'linguistic' },       // diverse alumni interviews
  { trait: 'growth', secondary: 'logical' },          // personal constraint audit
  { trait: 'realistic', secondary: 'grit' }           // short immersion bootcamp
);
SENIOR_MATRIX['sq60'] = m4(
  { trait: 'realistic', secondary: 'growth' },        // hands-on experience track record
  { trait: 'conventional', secondary: 'logical' },    // degree & entrance exam rigor
  { trait: 'social', secondary: 'realistic' },        // daily workplace culture
  { trait: 'numerical', secondary: 'enterprising' }   // market demand & compensation
);

// --- Section 7: Values & Motivation (sq61 - sq70) ---
SENIOR_MATRIX['sq61'] = m4(
  { trait: 'investigative', secondary: 'realistic' }, // solving impactful real problems
  { trait: 'growth', secondary: 'curiosity' },        // acquiring cutting-edge skills
  { trait: 'social', secondary: 'enterprising' },     // team collaboration & synergy
  { trait: 'enterprising', secondary: 'grit' }        // prestige, awards & market recognition
);
SENIOR_MATRIX['sq62'] = m4(
  { trait: 'enterprising', secondary: 'numerical' },  // financial independence
  { trait: 'investigative', secondary: 'curiosity' }, // intellectual autonomy
  { trait: 'social', secondary: 'growth' },           // helping underserved communities
  { trait: 'artistic', secondary: 'growth' }          // creative self-expression
);
SENIOR_MATRIX['sq63'] = lvl('growth', 'grit');
SENIOR_MATRIX['sq64'] = m4(
  { trait: 'social', secondary: 'linguistic' },       // public benefit & ethics
  { trait: 'enterprising', secondary: 'growth' },     // innovation & market disruption
  { trait: 'conventional', secondary: 'grit' },       // operational excellence
  { trait: 'investigative', secondary: 'curiosity' }  // scientific discovery
);
SENIOR_MATRIX['sq65'] = lvl('grit', 'growth');
SENIOR_MATRIX['sq66'] = lvl('growth', 'curiosity');
SENIOR_MATRIX['sq67'] = m4(
  { trait: 'conventional', secondary: 'grit' },       // job security & stability
  { trait: 'enterprising', secondary: 'growth' },     // high-growth startup environment
  { trait: 'investigative', secondary: 'logical' },   // research institute / academia
  { trait: 'social', secondary: 'enterprising' }      // social sector / public service
);
SENIOR_MATRIX['sq68'] = lvl('growth', 'grit');
SENIOR_MATRIX['sq69'] = lvl('growth', 'social');
SENIOR_MATRIX['sq70'] = lvl('enterprising', 'grit');

// --- Section 8: Self-Awareness & Strengths (sq71 - sq80) ---
SENIOR_MATRIX['sq71'] = m4(
  { trait: 'curiosity', secondary: 'growth' },        // deep engagement activities
  { trait: 'social', secondary: 'growth' },           // external feedback loops
  { trait: 'investigative', secondary: 'realistic' }, // trial across domains
  { trait: 'logical', secondary: 'growth' }           // introspective difficulty audit
);
SENIOR_MATRIX['sq72'] = lvl('growth', 'logical');
SENIOR_MATRIX['sq73'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // structured problem solving
  { trait: 'artistic', secondary: 'artistic' },        // visual & creative concepts
  { trait: 'social', secondary: 'linguistic' },       // interpersonal connection & empathy
  { trait: 'conventional', secondary: 'numerical' }   // systematic execution & data
);
SENIOR_MATRIX['sq74'] = lvl('growth', 'grit');
SENIOR_MATRIX['sq75'] = lvl('growth', 'social');
SENIOR_MATRIX['sq76'] = lvl('growth', 'curiosity');
SENIOR_MATRIX['sq77'] = m4(
  { trait: 'realistic', secondary: 'realistic' },        // kinesthetic / building
  { trait: 'artistic', secondary: 'artistic' },        // visual design
  { trait: 'linguistic', secondary: 'social' },       // writing & public speaking
  { trait: 'logical', secondary: 'numerical' }        // mathematical reasoning
);
SENIOR_MATRIX['sq78'] = lvl('growth', 'grit');
SENIOR_MATRIX['sq79'] = lvl('growth', 'logical');
SENIOR_MATRIX['sq80'] = lvl('growth', 'curiosity');

// --- Section 9: Planning & Future Readiness (sq81 - sq90) ---
SENIOR_MATRIX['sq81'] = m4(
  { trait: 'enterprising', secondary: 'logical' },    // clear outcome definition
  { trait: 'conventional', secondary: 'numerical' },  // monthly milestones breakdown
  { trait: 'conventional', secondary: 'grit' },       // resource & time audit
  { trait: 'growth', secondary: 'grit' }              // review checkpoints schedule
);
SENIOR_MATRIX['sq82'] = lvl('conventional', 'grit');
SENIOR_MATRIX['sq83'] = m4(
  { trait: 'investigative', secondary: 'conventional' },// degree course options
  { trait: 'realistic', secondary: 'enterprising' },  // skill bootcamps / diplomas
  { trait: 'enterprising', secondary: 'growth' },     // direct entrepreneurial track
  { trait: 'social', secondary: 'linguistic' }        // professional guidance & counseling
);
SENIOR_MATRIX['sq84'] = lvl('grit', 'growth');
SENIOR_MATRIX['sq85'] = m4(
  { trait: 'conventional', secondary: 'numerical' },  // budget & financing roadmap
  { trait: 'investigative', secondary: 'logical' },   // academic cutoffs & entrance exams
  { trait: 'realistic', secondary: 'grit' },          // practical portfolio preparation
  { trait: 'social', secondary: 'linguistic' }        // recommendation letters & networking
);
SENIOR_MATRIX['sq86'] = lvl('growth', 'grit');
SENIOR_MATRIX['sq87'] = lvl('conventional', 'enterprising');
SENIOR_MATRIX['sq88'] = lvl('growth', 'curiosity');
SENIOR_MATRIX['sq89'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // research top tier universities
  { trait: 'realistic', secondary: 'enterprising' },  // industry certification pathways
  { trait: 'social', secondary: 'linguistic' },       // alumni career trajectories
  { trait: 'conventional', secondary: 'numerical' }   // admission criteria & eligibility
);
SENIOR_MATRIX['sq90'] = lvl('growth', 'grit');

// --- Section 10: Digital Responsibility & Information Judgment (sq91 - sq100) ---
SENIOR_MATRIX['sq91'] = m4(
  { trait: 'investigative', secondary: 'conventional' },// verify publisher & date
  { trait: 'investigative', secondary: 'logical' },   // corroborate claims across sources
  { trait: 'logical', secondary: 'linguistic' },      // detect author bias & rhetoric
  { trait: 'conventional', secondary: 'linguistic' }  // scholarly citation & synthesis
);
SENIOR_MATRIX['sq92'] = lvl('investigative', 'logical');
SENIOR_MATRIX['sq93'] = lvl('conventional', 'social');
SENIOR_MATRIX['sq94'] = m4(
  { trait: 'logical', secondary: 'investigative' },   // scrutinize methodology & sample
  { trait: 'numerical', secondary: 'investigative' }, // check graph scale & statistical manipulation
  { trait: 'social', secondary: 'linguistic' },       // peer review consensus
  { trait: 'conventional', secondary: 'logical' }     // institutional accreditation
);
SENIOR_MATRIX['sq95'] = lvl('conventional', 'grit');
SENIOR_MATRIX['sq96'] = lvl('investigative', 'logical');
SENIOR_MATRIX['sq97'] = lvl('social', 'growth');
SENIOR_MATRIX['sq98'] = m4(
  { trait: 'investigative', secondary: 'curiosity' }, // deep research with AI tools
  { trait: 'logical', secondary: 'grit' },            // critical thinking verification
  { trait: 'artistic', secondary: 'growth' },         // creative ideation brainstorming
  { trait: 'conventional', secondary: 'logical' }     // structured workflow optimization
);
SENIOR_MATRIX['sq99'] = lvl('conventional', 'social');
SENIOR_MATRIX['sq100'] = m4(
  { trait: 'investigative', secondary: 'logical' },   // algorithmic literacy & privacy
  { trait: 'social', secondary: 'growth' },           // constructive digital citizenship
  { trait: 'conventional', secondary: 'grit' },       // healthy screen time discipline
  { trait: 'enterprising', secondary: 'growth' }      // professional digital footprint
);

// Merge into single SCORING_MATRIX
const FULL_MATRIX = { ...JUNIOR_MATRIX, ...SENIOR_MATRIX };

console.log('Total Junior mapped:', Object.keys(JUNIOR_MATRIX).length);
console.log('Total Senior mapped:', Object.keys(SENIOR_MATRIX).length);
console.log('Total full mapped:', Object.keys(FULL_MATRIX).length);

// Generate lib/scoring_matrix.ts file content
let tsContent = `// ============================================================================
// APTORA AI — PSYCHOMETRIC OPTION SCORING MATRIX
// Track 1: Junior (Class 9-10): jq01 - jq100
// Track 2: Senior (Class 11-12): sq01 - sq100
// Total: 200 Questions x 4 Options (800 Option Scored Nodes)
// Dimensions:
//   realistic, investigative, artistic, social, enterprising, conventional
//   logical, numerical, linguistic, growth, grit, curiosity
// Scale: 1 to 4 points per dimension.
// ============================================================================

export type TraitKey =
  | "realistic"
  | "investigative"
  | "artistic"
  | "social"
  | "enterprising"
  | "conventional"
  | "logical"
  | "numerical"
  | "linguistic"
  | "growth"
  | "grit"
  | "curiosity";

export type OptionScores = Partial<Record<TraitKey, number>>;
export type QuestionScoreMap = Record<"a" | "b" | "c" | "d", OptionScores>;

export const SCORING_MATRIX: Record<string, QuestionScoreMap> = ${JSON.stringify(FULL_MATRIX, null, 2)};
`;

fs.writeFileSync(path.resolve('lib/scoring_matrix.ts'), tsContent, 'utf8');
console.log('Successfully written lib/scoring_matrix.ts');
