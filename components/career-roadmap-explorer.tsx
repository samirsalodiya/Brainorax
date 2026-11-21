"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Assessment, CareerReport, GraduateProfile, User } from "@/lib/types";
import { saveRoadmapPdf } from "@/lib/roadmap-downloads";
import { getStudentPracticeIdeas } from "@/lib/student-practice-plan";

type Roadmap = {
  id: string;
  title: string;
  group: string;
  keywords: string[];
  route: string[];
  why: string;
  subjects: string[];
  study: string;
  skills: string[];
  project: string;
  roles: string[];
  checks: string[];
  pathways?: Roadmap[];
};

const ROADMAPS: Roadmap[] = [
  { id: "engineering", title: "Engineering & technology", group: "Science / applied technology", keywords: ["engineering", "tech", "science", "computer", "mechanical", "civil", "data"], route: ["Current class", "Maths + science subject choices", "Diploma or degree route", "Choose a branch", "Build projects and practical skills", "Explore related entry roles"], why: "A route to explore if you enjoy investigating how things work, solving structured problems, or building systems. This is an exploration prompt, not a prediction.", subjects: ["Mathematics", "Physics", "Chemistry or board-approved alternatives", "Computer science / electronics where offered"], study: "Diploma and degree durations vary by qualification, institution and entry route. Confirm the exact duration and eligibility on the institution’s current prospectus.", skills: ["Maths foundations", "Problem solving", "Digital tools for the chosen branch", "Communication and teamwork"], project: "Choose one small build: a simple app, a bridge model, a sensor experiment, or a CAD design. Record what you tried and learned.", roles: ["Civil, mechanical, electrical or electronics roles", "Software / IT roles", "Network or systems roles after relevant study and hands-on networking practice"], checks: ["Check the school/board subject combinations available to you.", "Compare diploma and degree eligibility with current official institution pages.", "Ask a teacher or working professional what day-to-day work is actually like."] },
  { id: "health", title: "Health & life sciences", group: "Science / healthcare", keywords: ["medicine", "health", "life science", "biology", "doctor", "nursing"], route: ["Current class", "Biology and required science subjects", "Recognized course / qualification", "Clinical or lab practice", "Specialization and registration if required", "Explore care, lab or research roles"], why: "A route to explore if health, biology, careful observation, and supporting people or scientific work interest you.", subjects: ["Biology", "Chemistry", "Physics where required", "English and communication"], study: "Training length differs greatly across medicine, nursing, allied health, laboratory and life-science courses. Verify the current course, recognition, duration and licensing rules before applying.", skills: ["Scientific foundations", "Careful observation", "Ethical practice", "Clear communication"], project: "Explore a public-health topic using a trusted source; make a one-page explainer and discuss it with a science teacher.", roles: ["Doctor after MBBS, internship and required registration", "Registered nurse after a recognized nursing qualification", "Allied-health practitioner after the relevant qualification", "Laboratory or life-science assistant", "Public-health or research support"], checks: ["Confirm current board prerequisites and entrance requirements.", "Verify recognition and registration requirements with the relevant regulator.", "Compare supervised placements and location options."] },
  { id: "commerce", title: "Commerce, finance & business", group: "Commerce / business", keywords: ["commerce", "finance", "account", "business", "economics", "ca"], route: ["Current class", "Commerce / suitable subject combination", "Degree or professional qualification", "Practice with real examples", "Choose finance, accounting or business focus", "Explore related roles"], why: "A route to explore if you like working with numbers, organizing information, understanding markets, or planning how organizations operate.", subjects: ["Accountancy", "Business studies", "Economics", "Mathematics / applied mathematics where useful or required"], study: "Degree and professional qualification timelines differ. Professional examinations may have staged requirements; check the current institute rules and your board’s subject options.", skills: ["Numeracy and spreadsheets", "Reading financial information", "Research and presentation", "Ethics and accuracy"], project: "Create a sample monthly budget or compare two public company annual reports using a simple table.", roles: ["Accounting and audit pathways", "Banking and financial services", "Business / market analysis", "Operations or entrepreneurship"], checks: ["Check subject prerequisites for each course.", "Compare professional qualification stages and current exam rules.", "Use current course and vacancy information; role requirements vary by employer."] },
  { id: "humanities", title: "Humanities, law & public service", group: "Arts / humanities", keywords: ["arts", "humanities", "law", "public", "policy", "journal", "social"], route: ["Current class", "Humanities / chosen subject combination", "Degree or professional route", "Build writing and research evidence", "Choose law, policy, media or social-science focus", "Explore related roles"], why: "A route to explore if you are curious about people, society, language, history, public issues, argument, or communication.", subjects: ["History", "Political science", "Economics", "Languages", "Psychology or legal studies where offered"], study: "Course duration and professional eligibility depend on the chosen route and institution. Law and public-service pathways have distinct admission and examination rules.", skills: ["Reading and writing", "Evidence-based reasoning", "Speaking and listening", "Research and civic awareness"], project: "Pick a local issue, compare two credible sources, and write a short evidence-based brief with questions for further research.", roles: ["Law-related roles after the required qualification", "Media and communications", "Research and public policy", "Education and social-sector work"], checks: ["Verify current course recognition, admission and professional rules.", "Check whether a role needs a separate examination or license.", "Talk to a practitioner about daily work and early-career routes."] },
  { id: "diploma", title: "Diploma & applied technical routes", group: "Applied / vocational", keywords: ["diploma", "applied", "technical", "vocational", "hands-on", "polytechnic"], route: ["Current class", "Compare board and vocational options", "Recognized diploma / certificate", "Workshop or field practice", "Optional lateral study route", "Explore technician and associate roles"], why: "A practical route to explore if you prefer learning by making, repairing, testing, or applying technical knowledge.", subjects: ["Maths and science foundations as required", "Trade / branch subjects", "Communication and workplace safety"], study: "Duration, entry class, recognition and progression options depend on the exact program. Confirm details with the issuing board or institution.", skills: ["Hands-on practice", "Safety and measurement", "Technical reading", "Troubleshooting"], project: "Build a safe, supervised sample relevant to the chosen trade and document the steps, tools and safety checks.", roles: ["Technician and field-support roles", "Workshop / production roles", "Service and maintenance", "Further technical study after checking eligibility"], checks: ["Verify the awarding body and qualification recognition.", "Ask about workshop hours, equipment and placement.", "Confirm whether the diploma supports later study or licensing."] },
  { id: "design", title: "Design, media & creative production", group: "Creative / digital", keywords: ["design", "creative", "art", "video", "media", "animation", "visual"], route: ["Current class", "Explore visual / media subjects", "Short course or relevant degree", "Create a small portfolio", "Choose a creative specialization", "Explore studio, freelance or in-house roles"], why: "A route to explore if you enjoy visual storytelling, making things, editing, or communicating ideas through media.", subjects: ["Art / design / media subjects where available", "Language and communication", "Digital tools and basic business skills"], study: "There are multiple entry routes, including formal programs and portfolio-led learning. Course length and hiring expectations vary; review current local opportunities.", skills: ["Visual communication", "Editing and design tools", "Feedback and revision", "Copyright and accessibility basics"], project: "Make a short, captioned video or a three-piece design portfolio around one topic; include a note explaining your choices.", roles: ["Video editor", "Graphic / visual designer", "Motion or animation assistant", "Content production roles"], checks: ["Review real entry-level job descriptions in your location.", "Verify required software and device access before committing.", "Use original or properly licensed media in your portfolio."] },
  { id: "digital-marketing", title: "Digital marketing & social media", group: "Creative / business / digital", keywords: ["digital marketing", "marketing", "social media", "smm", "content", "communication"], route: ["Current class", "Learn communication and basic numeracy", "Short course or degree as useful", "Run a small ethical practice campaign", "Build evidence and analytics skills", "Explore entry roles"], why: "A route to explore if you like communication, audience research, creative testing, and using evidence to improve a campaign.", subjects: ["Language / communication", "Business or economics where available", "Maths / data foundations", "Digital media"], study: "Some roles are portfolio-led while others prefer a degree or specialized experience. Course length and employer requirements vary; compare current vacancies.", skills: ["Writing and content planning", "Audience research", "Analytics and measurement", "Privacy, consent and ad ethics"], project: "Plan a small awareness campaign for a school club: define audience, create two sample posts, and measure reach without collecting unnecessary personal data.", roles: ["Social-media assistant", "Content / SEO assistant", "Digital marketing executive", "Campaign analytics support"], checks: ["Compare current local job descriptions, not only course advertisements.", "Check whether a course teaches practical work and measurement.", "Do not treat a certificate as a guarantee of work or a particular outcome."] },
  { id: "agri-environment", title: "Agriculture, food & environment", group: "Science / environment", keywords: ["agriculture", "environment", "food", "natural", "field", "biology"], route: ["Current class", "Explore science / geography subject options", "Relevant degree, diploma or field route", "Lab / farm / field exposure", "Choose a specialization", "Explore related roles"], why: "A route to explore if living systems, food, land, climate, fieldwork, or sustainable resource use interest you.", subjects: ["Biology", "Chemistry", "Geography", "Maths or data foundations depending on course"], study: "Programs range across agriculture, food science, ecology and environmental work. Verify prerequisites, field components and recognition with the current institution prospectus.", skills: ["Observation and record keeping", "Basic data handling", "Field and lab safety", "Scientific communication"], project: "Track a supervised plant-growth or local-waste observation for several weeks and present the method and limitations.", roles: ["Agriculture and food-sector roles", "Environmental field or lab support", "Research and extension pathways", "Sustainability operations"], checks: ["Check course prerequisites and practical/field requirements.", "Ask about placements, equipment and field safety.", "Review current local employers and role requirements."] },
  { id: "education-psychology", title: "Education, psychology & people support", group: "People / social science", keywords: ["psychology", "education", "teaching", "people", "social", "support"], route: ["Current class", "Explore social-science subject choices", "Relevant degree / recognized training", "Supervised practice where required", "Choose a focus", "Explore education or support roles"], why: "A route to explore if you enjoy learning how people learn, explaining ideas, listening, or supporting groups.", subjects: ["Psychology where available", "Education / social science", "Language and communication", "Statistics foundations for research"], study: "Professional titles and practice requirements vary. Verify recognized qualifications, supervision and licensing rules before offering services.", skills: ["Listening and explanation", "Research literacy", "Boundaries and ethics", "Inclusive communication"], project: "Create a short lesson or study aid, ask a small group for feedback, and revise it based on what learners found clear.", roles: ["Education and tutoring pathways", "Learning-design support", "Research assistance", "Qualified counselling or psychology pathways after required training"], checks: ["Verify professional qualification and registration rules.", "Distinguish general support roles from regulated clinical practice.", "Ask institutions about supervised practice and progression."] },
  { id: "entrepreneurship", title: "Entrepreneurship & small business", group: "Business / applied", keywords: ["entrepreneur", "business", "enterprising", "marketing", "finance"], route: ["Current class", "Explore a problem area", "Learn business and communication basics", "Test a small idea safely", "Track costs and feedback", "Explore study, work or venture options"], why: "A route to explore if you enjoy noticing needs, organizing people or resources, and testing practical ideas.", subjects: ["Business studies / economics", "Maths and data basics", "Language and communication", "Digital tools"], study: "There is no single required degree for entrepreneurship. Formal study can help, but outcomes depend on the problem, execution, resources and context.", skills: ["Customer research", "Basic budgeting", "Clear communication", "Responsible experimentation"], project: "Interview a few willing people about one everyday problem, then make a low-cost prototype and record what you learned.", roles: ["Small-business operations", "Sales or customer success", "Product / project support", "Self-employment after careful planning"], checks: ["Do not invest money you cannot afford to lose.", "Check local rules, safety and permissions for any pilot.", "Separate practice projects from promises of guaranteed outcomes."] },
];

const GRADUATE_ROADMAPS: Roadmap[] = [
  { id: "grad-digital-tech", title: "Digital technology & software", group: "Technology / digital", keywords: ["digital", "technical", "software", "technology", "systems", "data"], route: ["Review existing skills", "Select a target role", "Map skills from current job postings", "Build a work sample", "Get feedback and revise", "Apply and track learning"], why: "Explore this direction if you enjoy building, supporting, or improving digital products and systems.", subjects: ["Programming or no-code foundations as relevant", "Systems and security basics", "Data literacy", "Documentation"], study: "A degree is required for some roles; others value demonstrable experience and focused training. Verify requirements in current postings.", skills: ["Role-specific technical foundations", "Troubleshooting", "Work samples", "Technical communication"], project: "Build or document a small tool that solves a low-risk problem; explain the choices and limitations.", roles: ["Junior software / QA", "IT support and systems", "Web or app production", "Entry data roles after preparation"], checks: ["Compare five current job descriptions in your target location.", "Separate required skills from preferred credentials.", "Compare role responsibilities and required experience in current vacancies."] },
  { id: "grad-data-finance", title: "Data, finance & analysis", group: "Analysis / business", keywords: ["data", "analysis", "finance", "numerical", "research", "evidence"], route: ["Review transferable evidence", "Choose an analyst role", "Refresh spreadsheet and data skills", "Create a small case", "Get practitioner feedback", "Apply to suitable roles"], why: "Explore this direction if you like interpreting information and explaining what it may mean for a decision.", subjects: ["Statistics foundations", "Spreadsheets and visualization", "Relevant business / finance concepts", "Writing and presentation"], study: "Course expectations vary. Check whether a credential is required, preferred, or replaceable with evidence.", skills: ["Data cleaning", "Spreadsheet / SQL basics where relevant", "Reasoning about uncertainty", "Reporting"], project: "Use a public dataset to make a chart, explain its method and limitations, and write three cautious findings.", roles: ["Business or operations analyst", "Finance reporting support", "Research assistant", "Data analyst after preparation"], checks: ["Check current role requirements and tools.", "Use public or permissioned data.", "Compare role responsibilities and required experience in current vacancies."] },
  { id: "grad-marketing", title: "Marketing, content & communications", group: "Creative / business", keywords: ["marketing", "communication", "content", "audience", "creative", "social"], route: ["Choose a role focus", "Study audience and channel basics", "Make a sample campaign", "Measure responsibly", "Build a portfolio", "Seek feedback and apply"], why: "Explore this direction if you like writing, audience needs, creative work, or communicating a product or cause.", subjects: ["Writing and editing", "Audience research", "Digital channels", "Basic analytics"], study: "Some employers prefer a degree; others emphasize portfolio and practical evidence. Compare current job descriptions.", skills: ["Writing", "Content planning", "Measurement", "Copyright and privacy"], project: "Create a small campaign brief with an audience, goal, two sample posts and a success measure.", roles: ["Content / social assistant", "Marketing executive", "SEO or campaign support", "Communications coordinator"], checks: ["Review entry-level roles in your location.", "Use original or licensed assets.", "Avoid guaranteed placement claims."] },
  { id: "grad-people", title: "Education, people & learning", group: "People / education", keywords: ["people", "learning", "education", "support", "teaching", "social"], route: ["Choose a learner / support context", "Check qualification rules", "Build communication evidence", "Gain supervised practice if needed", "Choose a focus", "Plan credential or applications"], why: "Explore this direction if you enjoy helping people learn, communicate, or navigate structured support.", subjects: ["Learning and development", "Communication", "Relevant subject knowledge", "Ethics and safeguarding"], study: "Regulated roles have specific requirements. Verify recognized qualifications and registration rules for the exact role.", skills: ["Facilitation", "Listening", "Accessible materials", "Professional boundaries"], project: "Design a short learning aid, collect feedback from willing learners, and revise it.", roles: ["Training / learning support", "Education program assistant", "Instructional content support", "Regulated roles after required training"], checks: ["Confirm whether the role is regulated.", "Verify qualification recognition and safeguarding expectations.", "Ask practitioners about daily work and progression."] },
  { id: "grad-operations", title: "Operations, projects & service", group: "Operations / coordination", keywords: ["planning", "organized", "ownership", "project", "operations", "team"], route: ["Map past coordination examples", "Select an industry", "Learn tools and workflows", "Document an improvement", "Build stakeholder communication", "Apply and refine"], why: "Explore this direction if you like organizing work, coordinating people, or improving a process or service.", subjects: ["Process mapping", "Project planning", "Spreadsheet / documentation tools", "Communication"], study: "Requirements differ by industry; verify current postings for required tools, experience or credentials.", skills: ["Planning", "Process documentation", "Prioritization", "Stakeholder updates"], project: "Map a familiar process, identify one bottleneck, and propose a small measurable improvement.", roles: ["Project coordinator", "Operations associate", "Customer success operations", "Program support"], checks: ["Use concrete examples from past work.", "Check industry-specific compliance requirements.", "Compare role scope and responsibilities in current vacancies."] },
  { id: "grad-creative", title: "Creative production & design", group: "Creative / digital", keywords: ["creative", "design", "visual", "media", "video", "portfolio"], route: ["Choose a specialization", "Identify audience and format", "Create focused samples", "Collect feedback", "Document tools and process", "Apply or pitch"], why: "Explore this direction if you enjoy making visual, written, or multimedia work and improving it through feedback.", subjects: ["Design fundamentals", "Editing / production tools", "Accessibility", "Copyright"], study: "Portfolio expectations vary by role. Compare current local jobs and course outcomes before paying for training.", skills: ["Craft and iteration", "Tool fluency", "Brief interpretation", "Portfolio storytelling"], project: "Create an original piece for a clear brief and document your process, feedback and revision.", roles: ["Junior designer or editor", "Content producer", "Production assistant", "Motion / visual support"], checks: ["Use original or licensed portfolio assets.", "Check hardware and software costs.", "Review role-specific portfolios and job postings."] },
  { id: "grad-cybersecurity", title: "Cybersecurity & network support", group: "Technology / security", keywords: ["security", "network", "systems", "technical", "risk"], route: ["Choose a target support or security role", "Review its required foundations", "Practice networking and safe lab basics", "Document a small defensive project", "Get feedback and close skill gaps", "Apply to suitable entry roles"], why: "Explore this route if you enjoy troubleshooting, careful systems thinking and protecting digital services.", subjects: ["Networking foundations", "Operating system basics", "Security and privacy principles", "Clear technical writing"], study: "Training and certification preferences vary by employer. Check current entry-level vacancies before selecting a paid credential.", skills: ["Networking", "Documentation", "Safe troubleshooting", "Ethical handling of systems"], project: "Create a home lab diagram or security checklist using only systems you own or have permission to test.", roles: ["IT support", "Network support", "Security operations trainee", "Systems administration assistant"], checks: ["Never test systems without clear permission.", "Compare required and optional certifications in local listings.", "Verify course providers and recognition."] },
  { id: "grad-sales", title: "Sales & customer success", group: "Business / customer-facing", keywords: ["sales", "customer", "communication", "service", "relationship"], route: ["Choose an industry and role type", "Study customer needs and product context", "Practice clear discovery questions", "Build an ethical sample conversation", "Track feedback and learning", "Apply and review role fit"], why: "Explore this direction if you like listening, explaining options and helping people solve a problem.", subjects: ["Communication", "Product and market research", "Basic data and spreadsheets", "Customer privacy and ethics"], study: "Some roles are entry-level while others expect product knowledge or experience. Check the actual work and role expectations in current postings.", skills: ["Listening", "Clear explanation", "Follow-through", "Responsible use of customer information"], project: "Write a short customer FAQ for a familiar product and ask someone to review its clarity.", roles: ["Sales development", "Customer support", "Customer success associate", "Account coordination"], checks: ["Review role expectations, targets and working conditions carefully.", "Avoid roles that require misleading claims or payment before legitimate work.", "Ask about training, support and working conditions."] },
  { id: "grad-hr", title: "Human resources & talent", group: "People / operations", keywords: ["people", "human resources", "hr", "talent", "recruitment", "communication"], route: ["Explore HR role types", "Learn basic workplace and hiring processes", "Practice fair, structured communication", "Create a sample onboarding resource", "Review privacy and employment rules", "Seek supervised entry experience"], why: "Explore this direction if you are interested in helping teams work well and making people processes clearer and fairer.", subjects: ["Communication", "Workplace basics", "Record keeping", "Inclusion and confidentiality"], study: "Requirements vary by employer and country. Verify local employment law and qualification expectations for the role.", skills: ["Organized records", "Confidentiality", "Fair communication", "Coordination"], project: "Draft a simple first-week onboarding checklist and ask a mentor to review it for clarity and inclusion.", roles: ["Recruitment coordinator", "HR assistant", "Learning support", "People operations associate"], checks: ["Protect personal and confidential information.", "Check local employment-law requirements.", "Ask about role scope and supervision."] },
  { id: "grad-healthcare", title: "Healthcare & community services", group: "Health / public service", keywords: ["health", "care", "community", "service", "support", "wellbeing"], route: ["Choose a specific service role to research", "Verify recognized qualifications and registration", "Understand practical and safety requirements", "Speak with a qualified practitioner", "Plan relevant study or supervised experience", "Review fit and next steps"], why: "Explore this direction if you value wellbeing, service and careful work with people or health systems.", subjects: ["Role-specific foundations", "Communication", "Safety and ethics", "Relevant science or community knowledge"], study: "Many clinical roles are regulated and need recognized study or registration. Confirm requirements with official regulators and institutions.", skills: ["Careful communication", "Teamwork", "Record accuracy", "Professional boundaries"], project: "Research one role using official sources and prepare questions for a qualified practitioner; do not provide health advice yourself.", roles: ["Community health support", "Healthcare administration", "Allied health routes after qualification", "Clinical roles after required training"], checks: ["Confirm registration and recognition requirements.", "Verify placement, safety and course costs.", "Distinguish support roles from regulated clinical practice."] },
  { id: "grad-public-service", title: "Public service, law & governance", group: "Law / public service", keywords: ["public service", "civil service", "ias", "ips", "law", "judiciary", "governance", "policy"], route: ["Select an exam, legal or policy route", "Check current eligibility and qualification rules", "Map the official syllabus or study path", "Build subject knowledge and writing practice", "Prepare for selection and practical experience", "Review role-specific requirements and vacancies"], why: "Explore this field if you are interested in law, public institutions, governance, justice or evidence-based policy. Civil services, legal practice and judicial service are separate routes with different qualifications and selection rules.", subjects: ["Political science and governance", "Constitution, civil and criminal law", "History, economics and public policy", "Research, language and analytical writing"], study: "Civil-service and judicial recruitment depend on current official notices. Law practice requires the applicable recognized degree and professional requirements; duration and preparation vary by route.", skills: ["Evidence-led reading and writing", "Legal / policy research", "Clear communication", "Ethics and public accountability"], project: "Choose one public issue; compare an official source and an independent source, then write a one-page brief with evidence, uncertainties and questions.", roles: ["IAS / IPS / other civil services through UPSC CSE", "Civil Judge / Judicial Magistrate through state judicial-service recruitment", "Advocate / legal specialist after required qualification", "Policy and governance research roles"], checks: ["Use the latest UPSC or State / High Court notification for eligibility.", "Judicial recruitment rules are state-specific; confirm them directly.", "Check law recognition, enrolment and current AIBE / practice rules."] },
];

const FOUR_PATHWAYS = [
  { id: "arts", label: "Arts & humanities", routes: ["humanities", "education-psychology", "design"] },
  { id: "commerce", label: "Commerce", routes: ["commerce", "entrepreneurship", "digital-marketing"] },
  { id: "science", label: "Science", routes: ["engineering", "health", "agri-environment"] },
  { id: "diploma", label: "Diploma", routes: ["diploma"] },
] as const;

function getRecommendations(report: CareerReport) {
  const byStream: Record<string, string> = {
    commerce: "commerce",
    science: "engineering",
    diploma: "diploma",
    arts: "humanities",
    humanities: "humanities",
  };
  const rankedStreams = [...report.streamScores].sort((a, b) => b.value - a.value)
    .map((score) => {
      const label = score.label.trim().toLowerCase();
      return byStream[label] || (label.includes("science") ? "engineering" : label.includes("commerce") ? "commerce" : label.includes("diploma") ? "diploma" : label.includes("arts") || label.includes("humanit") ? "humanities" : undefined);
    })
    .filter((id): id is string => Boolean(id));
  if (rankedStreams.length) return [...new Set(rankedStreams)].slice(0, 2);
  const careerPaths = ROADMAPS.filter((path) => !["design", "digital-marketing"].includes(path.id));
  const ranked = report.topCareers.map((career) => {
    const text = `${career.title} ${career.cluster}`.toLowerCase();
    const matched = ROADMAPS.map((roadmap) => ({
      roadmap,
      hits: roadmap.keywords.filter((keyword) => text.includes(keyword)).length,
    })).filter((item) => careerPaths.some((path) => path.id === item.roadmap.id)).sort((a, b) => b.hits - a.hits)[0];
    return matched?.hits ? matched.roadmap.id : null;
  }).filter((id): id is string => Boolean(id));
  const streamText = [...report.streamScores].sort((a, b) => b.value - a.value).map((score) => score.label.toLowerCase());
  for (const stream of streamText) {
    const match = careerPaths.find((roadmap) => roadmap.group.toLowerCase().includes(stream) || roadmap.title.toLowerCase().includes(stream));
    if (match) ranked.push(match.id);
  }
  for (const id of ["engineering", "commerce", "humanities", "diploma", "health"]) ranked.push(id);
  return [...new Set(ranked)].slice(0, 3);
}

type ProgramChoice = { id: string; title: string; duration: string; study: string[]; roles: string[]; summary?: string; work?: string; pathway?: string[]; nextProgramIds?: string[]; sources?: { label: string; url: string }[] };
type PdfRoute = { key: string; roadmap: Roadmap; program: ProgramChoice };

function makePathwayRoadmap(id: string, label: string, routes: Roadmap[]): Roadmap {
  return {
    id: `pathway-${id}`, title: label, group: "Study pathway", keywords: routes.flatMap((route) => route.keywords),
    route: routes.flatMap((route) => route.route.slice(0, 2)),
    why: `${label} brings together ${routes.map((route) => route.title).join(", ")}. Explore the connected fields below, compare the subjects and entry routes for each course, and keep options open until you have checked current official requirements with your board and institutions.`,
    subjects: [...new Set(routes.flatMap((route) => route.subjects))].slice(0, 8),
    study: routes.map((route) => `${route.title}: ${route.study}` ).join(" "),
    skills: [...new Set(routes.flatMap((route) => route.skills))].slice(0, 8),
    project: routes.map((route) => route.project).join(" "), roles: routes.flatMap((route) => route.roles).slice(0, 12),
    checks: [...new Set(routes.flatMap((route) => route.checks))].slice(0, 8), pathways: routes,
  };
}

function escapePdfHtml(value: string) { return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[character] || character); }

function entryGuidance(program: ProgramChoice, junior: boolean, graduate: boolean) {
  const title = program.title.toLowerCase();
  if (/after mbbs/.test(title)) {
    return "This is postgraduate medical training after a recognized MBBS degree. Confirm internship / registration, current specialty-specific eligibility, entrance and counselling rules from the applicable official notices.";
  }
  if (/mbbs|doctor|nursing|pharmacy|allied health|clinical|medical/.test(title)) {
    return "Healthcare entry is course- and regulator-specific. Check the current official entrance notice, required Class 11–12 subjects, age/marks rules where applicable, recognized campus and registration requirements before choosing.";
  }
  if (/law|advocate|judiciar|civil judge/.test(title)) {
    return "Verify the recognized law-course route, current admission criteria and professional enrolment rules. Judicial recruitment and legal practice have separate eligibility steps; use the relevant official Bar, State or High Court notice.";
  }
  if (/civil services|ias|ips|state pcs/.test(title)) {
    return "Civil-service exams are selection routes, not degree courses. Check the latest UPSC or State Public Service Commission notice for degree, age, attempt, service and medical eligibility.";
  }
  if (graduate) {
    return "Compare current entry-level vacancies for this route. Confirm whether a specific degree, license, portfolio or experience is required; regulated work must meet the relevant authority’s current rules.";
  }
  if (junior) {
    return "At Class 9–10, use this route to explore. Check your board’s subject options and the target course’s official entry requirements; after Class 10, diploma and Class 11–12 routes can have different prerequisites.";
  }
  return "For Class 11–12, compare the subject combination and entrance requirements with the current official prospectus for the exact course and campus. Requirements can differ by institution, year and admission route.";
}

function pathwayDescription(program: ProgramChoice) {
  const fallback = `${program.title} is a route to explore through ${program.study.slice(0, 2).join(" and ")}. The exact qualification and entry route depend on the institution and current rules. Related work can include ${program.roles.slice(0, 2).join(" or ")}. Compare official requirements, practical training and real role descriptions before deciding.`;
  const source = program.summary?.trim() || fallback;
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 40) return words.slice(0, 50).join(" ");
  const supplements = [
    program.work,
    program.study.length ? `Useful subjects include ${program.study.slice(0, 2).join(" and ")}.` : "",
    program.roles.length ? `Possible directions include ${program.roles.slice(0, 2).join(" and ")}.` : "",
  ].filter(Boolean).join(" ").split(/\s+/).filter(Boolean);
  const completion = "Compare a typical week of study and work with your interests, and check current requirements before deciding.".split(/\s+/);
  return [...words, ...supplements, ...completion].slice(0, 50).join(" ");
}

function durationSummary(duration: string) {
  if (/4\.5 academic years followed by 1 year|mbbs: 4\.5 years of academic study plus 1 year/i.test(duration)) return "4.5y academics + 1y internship";
  if (/typically 3 years for broad-specialty postgraduate degrees/i.test(duration)) return "Typically 3y after MBBS";
  if (/integrated law is commonly 5 years after class 12; a 3-year ll\.b\./i.test(duration)) return "5y integrated law · 3y LL.B. after bachelor's";
  if (/diploma is often 3 years after class 10;\s*be\/btech is commonly 4 years after class 12/i.test(duration)) return "Approx. 3y diploma · 4y BE/BTech";
  if (/diploma is often 3 years after class 10/i.test(duration)) return "Approx. 3y diploma · degree route varies";
  if (/often 3 years after class 10/i.test(duration)) return "About 3 years · entry route varies";
  if (/undergraduate routes are often 3–4 years|a bachelor's route is commonly 3–4 years|degree routes are commonly 3–4 years|bachelor's routes are commonly 3–4 years/i.test(duration)) return "Usually 3–4 years · verify course";
  if (/no single course duration/i.test(duration) || /there is no single required degree/i.test(duration)) return "No fixed duration · depends on route";
  if (/short practice projects|portfolio project|practice can begin|build practical samples|skill-building can start/i.test(duration)) return "Flexible route · course length varies";
  return "Duration varies · check official course details";
}

const sourceReferenceDate = () => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
const OFFICIAL_SOURCES: Record<string, { label: string; url: string }[]> = {
  engineering: [{ label: "NTA · JEE Main information bulletin", url: "https://jeemain.nta.nic.in/information-bulletin/" }, { label: "AICTE · technical education approvals", url: "https://www.aicte-india.org/" }],
  health: [{ label: "NMC · Graduate Medical Education Regulations", url: "https://www.nmc.org.in/MCIRest/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FLatestNews%2F246254.pdf" }, { label: "MCC · medical counselling", url: "https://mcc.nic.in/" }],
  commerce: [{ label: "NTA · CUET UG admissions and bulletins", url: "https://cuet.nta.nic.in/" }, { label: "UGC · university recognition and information", url: "https://www.ugc.gov.in/" }],
  humanities: [{ label: "NTA · CUET UG admissions and bulletins", url: "https://cuet.nta.nic.in/" }, { label: "UGC · university recognition and information", url: "https://www.ugc.gov.in/" }, { label: "BCI · legal education and enrolment", url: "https://www.barcouncilofindia.org/" }],
  diploma: [{ label: "AICTE · technical education approvals", url: "https://www.aicte-india.org/" }, { label: "Gujarat ACPC · diploma admissions", url: "https://gujacpc.admissions.nic.in/notices-diploma/" }, { label: "DGT · vocational training information", url: "https://dgt.gov.in/" }],
  design: [{ label: "NID · official admissions information", url: "https://admissions.nid.edu/" }, { label: "NTA · CUET UG admissions and bulletins", url: "https://cuet.nta.nic.in/" }],
  "digital-marketing": [{ label: "UGC · university recognition and information", url: "https://www.ugc.gov.in/" }, { label: "National Career Service · role information", url: "https://www.ncs.gov.in/" }],
  "agri-environment": [{ label: "ICAR · agriculture and allied admissions", url: "https://icar.org.in/node/11234" }, { label: "NTA · CUET UG admissions and bulletins", url: "https://cuet.nta.nic.in/" }],
  "education-psychology": [{ label: "NCTE · recognized teacher education", url: "https://ncte.gov.in/" }, { label: "UGC · university recognition and information", url: "https://www.ugc.gov.in/" }],
  entrepreneurship: [{ label: "UGC · university recognition and information", url: "https://www.ugc.gov.in/" }, { label: "NTA · CUET UG admissions and bulletins", url: "https://cuet.nta.nic.in/" }],
};
function getOfficialSources(roadmap: Roadmap, program: ProgramChoice) {
  const sources = program.sources?.length ? program.sources : OFFICIAL_SOURCES[roadmap.id] || [{ label: "National Career Service · role information", url: "https://www.ncs.gov.in/" }];
  return sources;
}

const PROGRAMS: Record<string, ProgramChoice[]> = {
  engineering: [
    { id: "civil", title: "Civil engineering", duration: "Diploma is often 3 years after Class 10; BE/BTech is commonly 4 years after Class 12.", study: ["Applied mathematics", "Engineering drawing and design", "Construction materials and surveying", "Structures, roads, water or geotechnics (varies by curriculum)"], roles: ["Site or design support", "Surveying technician", "Civil engineering roles after the required qualification"] },
    { id: "mechanical", title: "Mechanical engineering", duration: "Diploma is often 3 years after Class 10; BE/BTech is commonly 4 years after Class 12.", study: ["Mechanics and materials", "Thermodynamics", "Manufacturing processes", "CAD and machine design"], roles: ["Maintenance or production support", "CAD technician", "Mechanical engineering roles after the required qualification"] },
    { id: "electrical", title: "Electrical engineering", duration: "Diploma is often 3 years after Class 10; BE/BTech is commonly 4 years after Class 12.", study: ["Circuit fundamentals", "Electrical machines", "Power systems and safety", "Control and measurement"], roles: ["Electrical technician", "Power or maintenance support", "Electrical engineering roles after the required qualification"] },
    { id: "computer", title: "Computer engineering / computing", duration: "Diploma is often 3 years after Class 10; degree length and eligibility vary by course.", study: ["Programming fundamentals", "Computer architecture", "Networks and databases", "Software projects and testing"], roles: ["IT or software support", "Junior development after building relevant skills", "Computer engineering roles after the required qualification"] },
    { id: "electronics", title: "Electronics & communication", duration: "Diploma is often 3 years after Class 10; BE/BTech is commonly 4 years after Class 12.", study: ["Analog and digital electronics", "Communication systems", "Embedded systems", "Testing and instrumentation"], roles: ["Electronics technician", "Testing or field support", "Electronics engineering roles after the required qualification"] },
  ],
  diploma: [
    { id: "diploma-civil", title: "Diploma in Civil Engineering", duration: "Often 3 years after Class 10; confirm the entry route and current institute prospectus.", study: ["Engineering mathematics", "Surveying and drawing", "Construction materials", "Structures, roads and water basics"], roles: ["Civil site technician", "Survey assistant", "CAD or construction support"] },
    { id: "diploma-mechanical", title: "Diploma in Mechanical Engineering", duration: "Often 3 years after Class 10; lateral entry and duration may differ.", study: ["Engineering mechanics", "Workshop and manufacturing", "Thermal systems", "Machine drawing and CAD"], roles: ["Production technician", "Maintenance assistant", "Quality or workshop support"] },
    { id: "diploma-electrical", title: "Diploma in Electrical Engineering", duration: "Often 3 years after Class 10; verify the board-approved course structure.", study: ["Electrical circuits", "Machines and power", "Wiring and safety", "Testing and control basics"], roles: ["Electrical technician", "Service and maintenance", "Power-sector support"] },
    { id: "diploma-computer", title: "Diploma in Computer Engineering", duration: "Often 3 years after Class 10; course titles vary by state and institute.", study: ["Programming", "Computer hardware", "Networks and databases", "Web/software project practice"], roles: ["IT support technician", "Network support", "Junior software support"] },
    { id: "diploma-electronics", title: "Diploma in Electronics & Communication", duration: "Often 3 years after Class 10; confirm recognition and syllabus.", study: ["Electronic devices", "Digital circuits", "Communication systems", "Embedded and lab practice"], roles: ["Electronics service technician", "Testing assistant", "Field support"] },
  ],
  health: [
    { id: "health-mbbs", title: "MBBS · Medical doctor", duration: "4.5 academic years followed by 1 year of compulsory rotating internship; verify current admission and registration rules.", study: ["Biology, anatomy and physiology", "Pathology, pharmacology and clinical subjects", "Patient assessment and supervised clinical rotations", "Medical ethics, communication and community health"], roles: ["Medical officer / doctor after qualification, internship and registration"], summary: "Undergraduate medical route. Admission uses the current official NEET-UG counselling process; the degree and internship do not by themselves replace required registration.", work: "Doctors examine patients, review symptoms and tests, explain care options, maintain clinical records and work with a healthcare team. Duties depend on qualification, registration and post.", pathway: ["Complete the required Class 11–12 subjects and meet current NEET-UG eligibility", "Secure a seat through the applicable official counselling route", "Complete 4.5 academic years and the compulsory rotating internship", "Meet current registration requirements before practising", "After MBBS, explore eligible postgraduate routes such as MD/MS"], nextProgramIds: ["health-md", "health-ms"], sources: [{ label: "NMC · Graduate Medical Education Regulations", url: "https://www.nmc.org.in/MCIRest/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FLatestNews%2F246254.pdf" }, { label: "MCC · UG medical counselling", url: "https://mcc.nic.in/ug-medical-counselling/" }] },
    { id: "health-md", title: "MD · Medical specialties after MBBS", duration: "Typically 3 years for broad-specialty postgraduate degrees; this route follows MBBS and the current postgraduate selection / counselling rules.", study: ["Choose an approved medical specialty", "Advanced diagnosis and clinical management", "Supervised residency and specialty practice", "Research, ethics and patient communication"], roles: ["Specialist physician · examples include General Medicine, Paediatrics, Radiology or Pathology; specialty scope varies"], summary: "MD is postgraduate study after MBBS, not a direct Class 12 course. Exact feeder qualifications, seats and counselling rules depend on the specialty and current official notices.", work: "MD specialists assess and manage conditions within their specialty, coordinate with other clinicians, document care and may teach or conduct research. Scope depends on the recognized specialty and registration.", pathway: ["Complete MBBS and required internship / registration steps", "Check current PG entrance, eligibility and counselling notices", "Select an approved MD specialty and institute", "Complete specialty training and examinations", "Practise within the recognized qualification and registration scope"], sources: [{ label: "NMC · Post-Graduate Medical Education Regulations 2023", url: "https://www.nmc.org.in/MCIRest/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FLatestNews%2FPGMER+2023.pdf" }, { label: "MCC · PG medical counselling", url: "https://mcc.nic.in/pg-medical-counselling/" }] },
    { id: "health-ms", title: "MS · Surgical specialties after MBBS", duration: "Typically 3 years for broad-specialty postgraduate degrees; this route follows MBBS and current postgraduate selection / counselling rules.", study: ["Choose an approved surgical specialty", "Surgical sciences and perioperative care", "Supervised procedures and clinical rotations", "Patient safety, ethics and team communication"], roles: ["Specialist surgeon · examples include General Surgery, Orthopaedics or Obstetrics & Gynaecology; specialty scope varies"], summary: "MS is postgraduate study after MBBS, not a direct school-leaver course. Confirm specialty eligibility, approved seats and current counselling rules with official sources.", work: "Surgeons assess cases, plan and perform procedures within their specialty, manage perioperative care and coordinate follow-up. Procedures require the recognized specialty and appropriate clinical setting.", pathway: ["Complete MBBS and required internship / registration steps", "Check current PG entrance, specialty eligibility and counselling notices", "Select an approved MS specialty and institute", "Complete specialty training and examinations", "Practise within the recognized qualification and registration scope"], sources: [{ label: "NMC · Post-Graduate Medical Education Regulations 2023", url: "https://www.nmc.org.in/MCIRest/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FLatestNews%2FPGMER+2023.pdf" }, { label: "MCC · PG medical counselling", url: "https://mcc.nic.in/pg-medical-counselling/" }] },
    { id: "health-nursing", title: "Nursing · patient and community care", duration: "Duration and entry requirements depend on the recognized nursing qualification and current INC / state rules.", study: ["Nursing foundations and patient safety", "Clinical practice and documentation", "Community health and communication", "Ethics and infection prevention"], roles: ["Registered nurse after the recognized qualification and applicable registration"], summary: "Compare recognized nursing qualifications and registration requirements before selecting a college or course.", work: "Nurses monitor patients, deliver care within their training and scope, maintain records, communicate with families and coordinate with clinical teams.", sources: [{ label: "Indian Nursing Council · regulations and recognized programmes", url: "https://indiannursingcouncil.org/" }] },
    { id: "health-pharmacy", title: "Pharmacy · medicines and safe use", duration: "Course duration and pharmacist registration requirements vary by recognized qualification and current Pharmacy Council rules.", study: ["Pharmaceutical sciences", "Medicines and dosage forms", "Dispensing safety and regulation", "Patient communication and documentation"], roles: ["Pharmacy technician / assistant where permitted", "Registered pharmacist after the required qualification and registration"], summary: "Check the course, institution recognition and registration pathway for the exact pharmacy role you want.", work: "Pharmacy roles may include preparing or dispensing medicines, maintaining records and explaining safe use within the person’s qualification and legal scope.", sources: [{ label: "Pharmacy Council of India · education and registration information", url: "https://pci.nic.in/" }] },
    { id: "health-allied", title: "Allied health · diagnostics and rehabilitation", duration: "Course length and eligibility differ by qualification; check current recognition and registration requirements for the selected role.", study: ["Role-specific anatomy and science", "Diagnostic, rehabilitation or technical practice", "Supervised placement and safety", "Professional communication and records"], roles: ["Allied-health technologist / therapist after the required recognized qualification", "Diagnostic or rehabilitation support within qualification scope"], summary: "Examples include diagnostic and rehabilitation pathways. Confirm each course’s recognition, supervised placement and professional scope before applying.", work: "Depending on the qualification, work may include diagnostic tests, rehabilitation support, equipment operation or patient preparation under the role’s approved scope.", sources: [{ label: "NCAHP · official information on allied and healthcare professions", url: "https://ncahp.abdm.gov.in/" }] },
    { id: "health-life-science", title: "Life sciences · laboratory and research", duration: "Bachelor, diploma and postgraduate routes vary by subject and institution; verify the current prospectus and practical requirements.", study: ["Biology and chemistry foundations", "Laboratory methods and safety", "Data recording and research methods", "Scientific writing and quality practices"], roles: ["Laboratory / research assistant after suitable training", "Life-science technician or quality support"], summary: "Life-science routes focus on scientific study and laboratory or research work; they do not automatically qualify someone for clinical practice.", work: "Laboratory and research staff prepare samples, follow protocols, record results and support supervised experiments or quality checks.", sources: [{ label: "National Career Service · career information and job listings", url: "https://www.ncs.gov.in/" }] },
  ],
  commerce: ["Accounting and audit", "Finance and banking", "Economics and analytics", "Business management", "Company / professional studies"].map((title, index) => ({ id: `business-${index}`, title, duration: "Common undergraduate routes are often 3–4 years; professional qualifications have separate stages. Verify the current institute rules.", study: [["Accountancy", "Tax and audit basics", "Business law", "Financial reporting"], ["Finance", "Banking", "Risk basics", "Spreadsheets and analysis"], ["Micro and macro economics", "Statistics", "Research methods", "Data interpretation"], ["Marketing", "Operations", "People management", "Business communication"], ["Business law", "Governance", "Professional papers", "Practical training where required"]][index], roles: [["Accounts assistant", "Audit trainee", "Tax support"], ["Banking operations", "Financial services support", "Credit operations"], ["Research assistant", "Business analyst trainee", "Policy support"], ["Operations associate", "Sales or marketing support", "Project coordination"], ["Roles depend on the relevant professional qualification and experience"]][index] })),
  "agri-environment": [
    { id: "agri-agriculture", title: "Agriculture and crop science", duration: "Degree, diploma and entry routes vary by state and institution; check the current prospectus and recognition status.", study: ["Crop science and soil basics", "Plant health and sustainable production", "Field methods and data records", "Agricultural economics and extension"], roles: ["Agriculture field / extension support", "Crop or soil research assistant", "Farm operations and advisory support"], summary: "Study routes range from agriculture degrees to recognized diplomas. Eligibility, field practice and professional registration depend on the exact course and state.", work: "Work may include crop and soil observation, field trials, farm planning, extension communication or supervised research." },
    { id: "agri-food", title: "Food science and quality", duration: "Course length and entry requirements depend on the specific food-science, technology or quality qualification.", study: ["Food chemistry and microbiology", "Processing and preservation", "Quality systems and food safety", "Laboratory and production methods"], roles: ["Food quality assistant", "Production and processing support", "Food laboratory technician after relevant training"], summary: "Compare course recognition, laboratory hours and industry placement before choosing a food-science route.", work: "Food-sector teams test samples, monitor production quality, maintain traceability and support food-safety procedures." },
    { id: "agri-environmental-science", title: "Environmental science and conservation", duration: "Bachelor and postgraduate options vary; field and laboratory components depend on the institution.", study: ["Ecology and environmental chemistry", "Geography and GIS basics", "Sampling, data and impact assessment", "Field safety, policy and reporting"], roles: ["Environmental field assistant", "Conservation project support", "Environmental monitoring technician after suitable training"], summary: "Environmental work can be field, laboratory, policy or project based. Verify course content and practical fieldwork for the target role.", work: "Teams collect and interpret environmental observations, support monitoring plans, maintain records and report findings with appropriate supervision." },
    { id: "agri-business", title: "Agribusiness and supply chains", duration: "Business and agriculture programs vary by institution; check subject prerequisites and placement options.", study: ["Agricultural markets and economics", "Supply chain and storage", "Business numeracy and spreadsheets", "Rural enterprise and communication"], roles: ["Agriculture operations associate", "Supply-chain and procurement support", "Market research assistant"], summary: "This route combines business operations with food and agriculture systems; compare practical work and local employer requirements.", work: "Roles may coordinate procurement, storage, logistics, market information or producer support." },
  ],
  "education-psychology": [
    { id: "education-psychology-study", title: "Psychology and behavioural science", duration: "Bachelor and postgraduate routes vary; clinical practice requires the applicable recognized professional training and registration.", study: ["Psychology foundations and research methods", "Statistics and evidence literacy", "Development and social behaviour", "Ethics, safeguarding and supervised practice"], roles: ["Research or program assistant", "People-support roles within training and scope", "Clinical psychologist only after the currently required recognized training and registration"], summary: "An undergraduate psychology course is not by itself a licence to provide clinical services. Check current RCI and institution rules for regulated practice.", work: "Study and support roles may involve research, learning programs or supervised services. Clinical assessment and treatment require the specific approved qualification and registration.", sources: [{ label: "Rehabilitation Council of India · recognized qualifications and registration", url: "https://rehabcouncil.nic.in/" }] },
    { id: "education-teaching", title: "Teaching and teacher education", duration: "Complete the suitable subject degree and recognized teacher-training route; duration and eligibility vary by level, board and state.", study: ["A teachable subject and strong subject knowledge", "Learning science, lesson planning and assessment", "Inclusive instruction and classroom communication", "Supervised school practice and current eligibility tests"], roles: ["School teacher after the required recognized qualification and eligibility", "Teaching assistant or tutor where permitted", "Curriculum and learning-content support"], summary: "The qualification route depends on the school level and state. Verify the current NCTE-recognized pathway and applicable teacher eligibility rules.", work: "Teachers plan lessons, explain subject concepts, assess learning, support student development and coordinate with families and colleagues.", sources: [{ label: "NCTE · teacher education regulations and recognition", url: "https://ncte.gov.in/" }] },
    { id: "education-learning-design", title: "Learning design and education programs", duration: "There is no single required degree; employers may prefer subject expertise, education training or a portfolio. Check vacancies.", study: ["Learning objectives and lesson design", "Accessible writing and digital tools", "Assessment and learner feedback", "Safeguarding and privacy"], roles: ["Learning-content assistant", "Education program coordinator", "Instructional design support"], summary: "This is a non-clinical education route. Build sample learning materials and check role requirements before paying for a course.", work: "Teams create lessons, study resources and program materials, test whether learners can use them and revise from feedback." },
    { id: "education-social-work", title: "Social work and community support", duration: "Recognized course requirements vary by role and employer; regulated or statutory posts may specify qualifications.", study: ["Social sciences and community systems", "Communication and case documentation", "Safeguarding, ethics and boundaries", "Supervised field practice"], roles: ["Community program assistant", "Social-service support worker after suitable training", "Casework roles subject to employer and regulatory requirements"], summary: "Explore supervised community work and check qualification, safety and safeguarding requirements for the exact role.", work: "Community teams connect people with services, support program delivery, keep records and work under the relevant professional supervision." },
  ],
  humanities: [
    { id: "humanities-law", title: "Lawyer / advocate", duration: "5-year integrated LL.B. after Class 12, or 3-year LL.B. after a bachelor’s degree; then State Bar enrolment and current AIBE / practice requirements as applicable.", study: ["Constitutional, criminal, civil and contract law", "Legal research, case reading and drafting", "Evidence, procedure, moot court and internships", "Professional ethics and client communication"], roles: ["Junior advocate / litigation associate", "Legal researcher or paralegal", "In-house legal support after suitable experience"], summary: "Study an approved law degree, build research and drafting skills through clinics and internships, then verify current enrolment and practice requirements. Early legal work often begins with supervised research or junior advocacy; independent practice takes time to build.", pathway: ["Choose 5-year integrated LL.B. after Class 12 or 3-year LL.B. after graduation", "Complete recognized legal study, internships and practical training", "Verify State Bar enrolment and current AIBE / Certificate of Practice rules", "Begin supervised junior practice; build drafting, research and court experience", "Specialize over time; casework and early practice opportunities vary widely"], sources: [{ label: "Bar Council of India", url: "https://www.barcouncilofindia.org/" }, { label: "All India Bar Examination · official information", url: "https://www.allindiabarexamination.com/about.html" }] },
    { id: "humanities-civil-services", title: "Civil services · IAS / IPS / other services", duration: "Complete a recognized bachelor’s degree (commonly 3–4 years), then qualify through the UPSC Civil Services Examination; preparation and selection time varies and is not a fixed course duration.", study: ["UPSC Prelims: current General Studies and aptitude syllabus", "Mains: essay, general studies, language papers and one optional subject", "Current affairs, polity, history, geography, economy and answer writing", "Interview/personality test; service allocation depends on rank, preference, vacancies and eligibility"], roles: ["IAS and other services: service duties, recruitment and allocation rules are set through current official notices", "IPS: service allocation and physical/medical standards apply; verify the current notice", "Other central services notified through the same examination"], summary: "IAS and IPS are service outcomes of the Civil Services Examination, not separate college courses. A bachelor’s degree is the usual minimum educational qualification; the exam has multiple stages, and clearing it does not guarantee a preferred service.", pathway: ["Complete a recognized bachelor’s degree in any eligible discipline", "Read the latest UPSC Civil Services Examination notice and syllabus", "Prepare for Prelims, then Mains and the personality test; pace varies by learner", "Submit service preferences and meet each service’s eligibility / medical standards", "Appointment and service depend on final rank, vacancies, preferences and rules"], sources: [{ label: "UPSC Civil Services Examination 2026", url: "https://www.upsc.gov.in/examinations/Civil%20Services%20%28Preliminary%29%20Examination%2C%202026" }, { label: "UPSC examination and degree eligibility overview", url: "https://cms.upsc.gov.in/about-us/divisions/examination/" }, ] },
    { id: "humanities-judiciary", title: "Judiciary · Civil Judge to higher courts", duration: "First complete an eligible 5-year integrated LL.B. after Class 12 or 3-year LL.B. after graduation; judicial recruitment preparation and any required practice period depend on the current state / High Court rules.", study: ["Constitutional, civil, criminal and procedural law", "Judgment writing, legal reasoning and language papers", "State-specific judicial service syllabus and current recruitment notice", "Court practice / qualifying experience where the applicable rules require it"], roles: ["Civil Judge / Judicial Magistrate through state judicial service recruitment", "Progression to senior judicial roles follows service rules and experience", "Higher-court appointment is a separate constitutional selection process, not an automatic promotion"], summary: "The typical entry route is a recognized LL.B. followed by the relevant state judicial service selection, subject to that state’s current eligibility rules. A judge’s later progression is governed by service and constitutional processes; it is not a guaranteed ladder or fixed-duration course.", pathway: ["Earn a recognized LL.B. through the eligible integrated or graduate-entry route", "Check the target State / High Court recruitment notice for age, practice and other criteria", "Prepare the notified law papers, language requirements and selection stages", "Join only after selection and complete required training / probation", "Later advancement follows applicable judicial service rules; higher courts use separate appointment processes"], sources: [{ label: "Department of Justice · Judicial recruitment overview", url: "https://www.dashboard.doj.gov.in/vacancy/" }, { label: "Department of Justice · Judicial-service eligibility is state-specific", url: "https://www.doj.gov.in/static/uploads/2026/04/c393f1e761f310476a68fe8f1f87c16a.pdf" }] },
    { id: "humanities-policy", title: "Public policy & social research", duration: "A bachelor’s degree commonly takes 3–4 years; optional postgraduate study often adds 1–2 years. Role requirements vary by employer and specialization.", study: ["Political science, economics, sociology or public administration", "Research methods, statistics and evidence evaluation", "Policy writing, program evaluation and public finance basics", "Internships, field research and data / communication tools"], roles: ["Policy / research assistant", "Program or monitoring associate", "Public administration and nonprofit research support"], summary: "Build a subject foundation through a bachelor’s degree, then strengthen research, data interpretation and concise policy writing. A master’s can help for some specialist roles, but check actual job descriptions before choosing one.", pathway: ["Choose a relevant bachelor’s subject and learn research fundamentals", "Create writing samples using credible public information", "Try an internship or supervised community / policy project", "Consider postgraduate study only after checking target-role requirements", "Apply for research, program and policy-support roles; progress with experience"] },
    { id: "humanities-media", title: "Journalism & communication", duration: "A bachelor’s degree commonly takes 3–4 years; diploma and portfolio routes vary by institution and employer.", study: ["Reporting, interviewing, editing and media law / ethics", "Language, verification and source evaluation", "Audio, video, photography and digital publishing", "Audience research, accessibility and portfolio practice"], roles: ["Reporting / editorial assistant", "Digital content producer", "Communications or public-information associate"], summary: "Combine strong language skills with reporting, verification and a portfolio of original work. Entry roles value clear samples and ethical practice; role opportunities depend on the medium, location and experience.", pathway: ["Build reading, writing and media-literacy foundations", "Study journalism / communication or an equivalent recognized route", "Create verified sample stories and multimedia work", "Complete supervised internships and learn newsroom ethics", "Apply to reporting, editing, content or communications roles"] },
    { id: "humanities-education", title: "Teaching & education", duration: "A bachelor’s degree commonly takes 3–4 years; teacher-training qualification and eligibility tests vary by school level, board and state.", study: ["A chosen teachable subject and strong subject knowledge", "Learning science, lesson planning and assessment", "Inclusive teaching and classroom communication", "Recognized teacher education and eligibility requirements for the target role"], roles: ["Teaching assistant / subject tutor where permitted", "School teacher after the required recognized qualification and eligibility", "Curriculum or learning-content support"], summary: "Choose a subject you want to teach, then verify the recognized teacher-training route for your intended school level and state. Teaching roles have formal eligibility rules; tutoring or content support is not the same qualification as a licensed/eligible school-teacher post.", pathway: ["Choose a school subject and explore teaching work", "Complete a suitable bachelor’s degree", "Check the current recognized teacher-training qualification for the intended level", "Meet applicable teacher eligibility tests / recruitment rules", "Build supervised classroom practice and apply to eligible roles"] },
  ],
  "grad-public-service": [
    { id: "grad-upsc", title: "UPSC Civil Services · IAS / IPS / other services", duration: "A recognized bachelor’s degree is the baseline educational route in the current UPSC notice; examination preparation has no fixed course length and selection time varies.", study: ["Latest UPSC Prelims syllabus and aptitude", "Mains essay, General Studies, language papers and optional subject", "Current affairs and structured answer writing", "Interview preparation and service-specific eligibility"], roles: ["IAS / IPS / other notified services; service allocation follows current government recruitment rules", "Service allocation depends on final rank, preferences, vacancies and eligibility"], summary: "For graduates, this is an examination and selection pathway rather than another required degree. Verify the current UPSC notice, plan a sustainable study cycle, and treat service allocation as competitive and uncertain.", pathway: ["Confirm your degree and eligibility against the latest UPSC notice", "Map the official syllabus to a realistic study timetable", "Practice Prelims questions, Mains writing and revision consistently", "Sit the successive stages if qualified and meet service-specific standards", "Review final rank, service preferences and notified vacancies"], sources: [{ label: "UPSC Civil Services Examination 2026", url: "https://www.upsc.gov.in/examinations/Civil%20Services%20%28Preliminary%29%20Examination%2C%202026" }, { label: "UPSC examination and degree eligibility overview", url: "https://cms.upsc.gov.in/about-us/divisions/examination/" }, ] },
    { id: "grad-state-services", title: "State civil services · State PCS", duration: "A bachelor’s degree is commonly required, but eligibility, language and exam stages vary by state and post; preparation time is individual.", study: ["State PSC’s latest notification and syllabus", "State history, geography, economy and governance", "Prelims / Mains / interview stages as notified", "Answer writing, local language and current affairs"], roles: ["State administrative, revenue and allied services as listed in the notification", "Posting depends on state cadre, post and current rules"], summary: "State civil-service exams can be a distinct public-service route alongside UPSC. Each State Public Service Commission sets its current notice, stages and post-specific conditions, so use the chosen state’s official material.", pathway: ["Select the state and read its current PSC notice", "Confirm degree, age, domicile / language and category rules", "Prepare state-specific and general syllabus topics", "Attempt the notified selection stages", "Choose among available posts only as permitted by rank and vacancy"] },
    { id: "grad-judiciary", title: "Judiciary · Civil Judge / Judicial Magistrate", duration: "Requires an eligible LL.B.; practice requirements and recruitment conditions must be checked in the target state’s current rules and notification.", study: ["Constitutional, civil, criminal and procedural law", "State-specific statutes and language papers", "Legal reasoning, judgment writing and interview", "Practice experience if required by the current state rules"], roles: ["Civil Judge / Judicial Magistrate after state-level selection", "Later progression under judicial service rules; higher-court appointments are separate"], summary: "This route is for law graduates and is governed by State Governments and High Courts. Do not assume one nationwide experience rule: check the target state’s latest judicial-service notice before planning.", pathway: ["Verify LL.B. recognition and the target state’s eligibility rules", "Check the latest High Court / PSC judicial recruitment notice", "Prepare the notified law syllabus and language papers", "Complete any practice requirement that applies to that recruitment", "Qualify selection and training; future progression follows service rules"] },
    { id: "grad-legal-practice", title: "Law practice · Advocate / legal specialist", duration: "Complete an eligible LL.B. (5-year integrated or 3-year graduate-entry route), then meet current State Bar enrolment and AIBE / practice requirements as applicable.", study: ["Legal research and drafting", "Constitutional, civil, criminal or commercial specialization", "Evidence, procedure, negotiation and professional ethics", "Internships, supervised casework and continuing learning"], roles: ["Junior advocate / litigation associate", "Legal researcher / contract support", "In-house or specialist legal roles with relevant experience"], summary: "A legal career begins with recognized legal education and the applicable enrolment / practice requirements. Choose a specialization by exploring real work and supervised experience; a law degree alone does not guarantee clients or work.", pathway: ["Confirm LL.B. route, recognition and current admission criteria", "Complete academic study, clinics and internships", "Verify State Bar enrolment and current AIBE / Certificate of Practice rules", "Start supervised junior practice or a suitable legal-support role", "Develop specialist knowledge and a credible work record"] },
    { id: "grad-policy-research", title: "Public policy & governance research", duration: "A relevant master’s is often 1–2 additional years after a bachelor’s, but many assistant roles have different requirements; verify each vacancy.", study: ["Policy analysis and public administration", "Economics / social science and statistics", "Program evaluation and research ethics", "Brief writing, data tools and field methods"], roles: ["Policy researcher / research associate", "Program monitoring and evaluation associate", "Governance or public-policy consultant after suitable experience"], summary: "Use a bachelor’s foundation, research experience and strong writing samples to enter policy or governance support. Postgraduate qualifications may help with specialist roles, but they are not universally mandatory.", pathway: ["Choose a policy theme and review real job descriptions", "Build research and data skills relevant to the theme", "Write a short evidence-based policy brief", "Seek supervised research or program experience", "Consider postgraduate study against the roles you actually want"] },
  ],
  design: ["Video editing", "Graphic design", "Animation and motion", "UI / digital design", "Photography and production"].map((title, index) => ({ id: `creative-${index}`, title, duration: "Skill-building can start with short practice projects; formal course lengths vary. Build a portfolio and compare actual job requirements.", study: [["Editing workflow", "Story and pacing", "Audio and captions", "Export formats"], ["Layout and typography", "Color", "Design software", "Accessibility"], ["Storyboarding", "Animation principles", "Motion tools", "Rendering basics"], ["User research", "Wireframes and prototypes", "Interface patterns", "Usability testing"], ["Lighting and composition", "Editing", "Copyright and consent", "Client workflow"]][index], roles: [["Video editor", "Content editor", "Post-production assistant"], ["Graphic designer", "Visual content assistant"], ["Motion designer", "Animation assistant"], ["UI designer", "Product design assistant"], ["Photographer", "Production assistant"]][index] })),
  "digital-marketing": ["Social media planning", "Content writing", "Search and SEO basics", "Campaign analytics", "Digital advertising"].map((title, index) => ({ id: `marketing-${index}`, title, duration: "Learn through guided practice and small projects; certificates are optional and do not guarantee employment.", study: [["Audience and goals", "Editorial calendar", "Accessible posts", "Consent and moderation"], ["Clear writing", "Research and fact checking", "Editing", "Brand voice"], ["Search intent", "On-page basics", "Content structure", "Ethical measurement"], ["Metrics and data quality", "Spreadsheets", "Simple dashboards", "Limitations and privacy"], ["Campaign objectives", "Creative testing", "Budget basics", "Ad policy and consent"]][index], roles: [["Social media assistant", "Community assistant"], ["Content writer", "Copy assistant"], ["SEO assistant", "Content operations"], ["Marketing analytics assistant"], ["Campaign assistant"]][index] })),
  "grad-marketing": ["Content strategy", "Social media & community", "SEO and search content", "Marketing analytics", "Campaign coordination"].map((title, index) => ({ id: `grad-marketing-${index}`, title, duration: "Practice can begin with a portfolio project; formal course length and employer requirements vary.", study: [["Audience research", "Editorial planning", "Content quality", "Copyright"], ["Channel planning", "Community guidelines", "Accessible content", "Measurement"], ["Search intent", "Content structure", "Technical basics", "Ethical SEO"], ["Campaign metrics", "Data quality", "Spreadsheets", "Reporting limits"], ["Briefs and timelines", "Creative testing", "Budget tracking", "Stakeholder updates"]][index], roles: [["Content strategist assistant", "Editorial coordinator"], ["Community manager assistant", "Social media executive"], ["SEO content specialist", "Search content assistant"], ["Marketing analyst assistant", "Campaign reporting"], ["Campaign coordinator", "Marketing operations"]][index] })),
  "grad-creative": ["Video editing", "Graphic design", "Motion and animation", "UI / digital design", "Photography and production"].map((title, index) => ({ id: `grad-creative-${index}`, title, duration: "Build practical samples; course duration varies by provider and specialization.", study: [["Editing workflow", "Story and pacing", "Audio and captions", "Export formats"], ["Layout and typography", "Color", "Design tools", "Accessibility"], ["Storyboarding", "Animation principles", "Motion tools", "Rendering"], ["User research", "Wireframes and prototypes", "Interface patterns", "Usability checks"], ["Lighting and composition", "Editing", "Copyright and consent", "Production planning"]][index], roles: [["Video editor", "Post-production assistant"], ["Graphic designer", "Visual content designer"], ["Motion designer", "Animation assistant"], ["UI designer", "Product design assistant"], ["Photographer", "Production assistant"]][index] })),
};

const SUBJECT_PROGRAM_IDS: Record<string, Record<number, string[]>> = {
  engineering: {
    0: ["civil", "mechanical", "electrical", "computer", "electronics"],
    1: ["civil", "mechanical", "electrical", "electronics"],
    2: ["civil", "mechanical", "electronics"],
    3: ["computer", "electronics"],
  },
  diploma: {
    0: ["diploma-civil", "diploma-mechanical", "diploma-electrical", "diploma-computer", "diploma-electronics"],
    1: ["diploma-civil", "diploma-mechanical", "diploma-electrical", "diploma-computer", "diploma-electronics"],
    2: ["diploma-civil", "diploma-mechanical", "diploma-electrical", "diploma-computer", "diploma-electronics"],
  },
  health: {
    0: ["health-mbbs", "health-nursing", "health-pharmacy", "health-allied", "health-life-science"],
    1: ["health-mbbs", "health-pharmacy", "health-allied", "health-life-science"],
    2: ["health-mbbs", "health-allied"],
    3: ["health-nursing", "health-allied", "health-life-science"],
  },
  commerce: {
    0: ["business-0", "business-4"],
    1: ["business-0", "business-3", "business-4"],
    2: ["business-1", "business-2", "business-3"],
    3: ["business-1", "business-2"],
  },
  humanities: {
    0: ["humanities-civil-services", "humanities-law", "humanities-policy", "humanities-media"],
    1: ["humanities-civil-services", "humanities-law", "humanities-judiciary", "humanities-policy"],
    2: ["humanities-policy", "humanities-civil-services", "humanities-media"],
    3: ["humanities-law", "humanities-media", "humanities-education"],
    4: ["humanities-law", "humanities-education"],
  },
  "agri-environment": {
    0: ["agri-agriculture", "agri-food", "agri-environmental-science"],
    1: ["agri-food", "agri-environmental-science"],
    2: ["agri-environmental-science", "agri-agriculture"],
    3: ["agri-agriculture", "agri-business"],
  },
  "education-psychology": {
    0: ["education-psychology-study", "education-social-work"],
    1: ["education-teaching", "education-learning-design", "education-social-work"],
    2: ["education-teaching", "education-learning-design", "education-social-work"],
    3: ["education-psychology-study", "education-learning-design"],
  },
};

function getProgramChoices(roadmap: Roadmap, graduate: boolean, junior = false): ProgramChoice[] {
  if (roadmap.id.startsWith("practice-")) return [{
    id: `${roadmap.id}-30-day-plan`,
    title: "30-day practice project",
    duration: "Four weeks · adjust the pace to schoolwork",
    study: roadmap.skills,
    roles: [],
    summary: roadmap.why,
    pathway: roadmap.route,
  }];
  if (PROGRAMS[roadmap.id]) return PROGRAMS[roadmap.id];
  const topics = [...roadmap.subjects, ...roadmap.skills];
  const roleRoutes = roadmap.roles.slice(0, 5).map((role, index) => {
    const study = Array.from({ length: Math.min(4, topics.length) }, (_, offset) => topics[(index * 2 + offset) % topics.length]);
    const duration = graduate
      ? "No single course duration applies to every role. Check whether the target job needs a specific credential, and plan any short course or portfolio work from current vacancies."
      : junior
        ? "Use Class 9–10 to build foundations and compare subjects. Any later diploma, degree or license has its own duration and entry rules; verify the exact course after choosing a route."
        : "After Class 12, related bachelor’s degrees commonly take 3–4 years; diploma, professional and regulated routes differ. Verify the exact course and entry requirements."
    return { id: `route-${index}`, title: role, duration, study, roles: [role] };
  });
  if (graduate) return [
    { id: "role-research", title: "Compare entry-level role routes", duration: "There is no single course duration; check the requirements for each role and any regulated credential.", study: roadmap.skills.slice(0, 4), roles: roadmap.roles.slice(0, 4), summary: `Compare current job descriptions for ${roadmap.roles.slice(0, 3).join(", ")}. Identify which skills you already have, which are missing and whether a recognized credential is actually required.` },
    ...roleRoutes,
  ];
  return roleRoutes.length ? roleRoutes : [{ id: "route-explore", title: "Explore this field", duration: roadmap.study, study: roadmap.subjects, roles: roadmap.roles }];
}

function makePracticeRoadmaps(report: CareerReport): Roadmap[] {
  return getStudentPracticeIdeas(report.miScores).map((idea) => ({
    id: idea.id,
    title: idea.title,
    group: "Study and practical skill",
    keywords: [],
    route: [...idea.weeks],
    why: `${idea.why} Response signal: ${idea.signal}.`,
    subjects: [idea.signal],
    study: "A flexible four-week plan. Keep this alongside schoolwork and change the activity if it is not useful.",
    skills: idea.skills,
    project: idea.project,
    roles: [],
    checks: ["Choose a school subject you are currently studying.", "Use trusted sources and ask a teacher or family member before practical activities.", "Treat the result as exploration, not a career decision."],
  }));
}

export function CareerRoadmapExplorer({ user, assessment, report, institution, institutionReady = true, graduateProfile }: {
  user: User;
  assessment: Assessment;
  report: CareerReport;
  institution: { name: string; logoUrl: string | null } | null;
  institutionReady?: boolean;
  graduateProfile?: GraduateProfile;
}) {
  const isGraduate = assessment.track === "graduate";
  const roadmaps = isGraduate ? GRADUATE_ROADMAPS : ROADMAPS;
  const recommendedIds = useMemo(() => {
    if (!isGraduate) return getRecommendations(report);
    const careerPaths = GRADUATE_ROADMAPS.filter((path) => !["grad-marketing", "grad-creative"].includes(path.id));
    const themes = graduateProfile?.modules.flatMap((module) => module.themes.map((theme) => ({ label: theme.label.toLowerCase(), count: theme.count }))) || [];
    const ranking = careerPaths.map((path) => ({ path, score: themes.reduce((sum, theme) => sum + path.keywords.reduce((hits, keyword) => hits + (theme.label.includes(keyword) ? theme.count : 0), 0), 0) })).sort((a, b) => b.score - a.score);
    const matched = ranking.filter((item) => item.score > 0).slice(0, 3).map((item) => item.path.id);
    return [...matched, ...careerPaths.map((path) => path.id)].filter((id, index, all) => all.indexOf(id) === index).slice(0, 3);
  }, [isGraduate, report, graduateProfile]);
  const skillIds = isGraduate ? ["grad-marketing", "grad-creative"] : ["digital-marketing", "design"];
  const otherCategoryCandidates = roadmaps.filter((path) => !recommendedIds.includes(path.id) && !skillIds.includes(path.id));
  const otherCategoryPaths = (isGraduate ? [roadmaps.find((path) => path.id === "grad-public-service"), ...otherCategoryCandidates] : otherCategoryCandidates).filter((path, index, all): path is Roadmap => Boolean(path) && all.findIndex((candidate) => candidate?.id === path?.id) === index).slice(0, 5);
  const skillPaths = useMemo(() => isGraduate ? roadmaps.filter((path) => skillIds.includes(path.id)) : makePracticeRoadmaps(report), [isGraduate, report, roadmaps]);
  // Open the recommendation branch on first load so the guide is immediately
  // usable instead of showing an apparently empty canvas with a single hidden
  // root trigger. A career category is selected only after the learner taps it.
  const [expandedIds, setExpandedIds] = useState<string[]>(["root", "group:suggested"]);
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null);
  const [pdfScope, setPdfScope] = useState<"category" | "selected">("category");
  const [selectedRouteIds, setSelectedRouteIds] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const [pdfLanguage, setPdfLanguage] = useState<"en" | "hi" | "hinglish">("en");
  const [preparedPdf, setPreparedPdf] = useState<{ blob: Blob; filename: string; categoryId: string; selectionKey: string; language: "en" | "hi" | "hinglish" } | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [pendingAutoDownload, setPendingAutoDownload] = useState<string | null>(null);
  const [skipSavedLinkUpdate, setSkipSavedLinkUpdate] = useState(false);
  const autoDownloadHandled = useRef(false);
  const generateRoadmapPdfRef = useRef<(() => Promise<void>) | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const mobileViewInitialized = useRef(false);
  const dragMovedRef = useRef(false);
  // Pointer capture keeps a drag attached to this viewport until release, even
  // when the pointer leaves the canvas. This avoids stale global drag state.
  const panStartRef = useRef<{ pointerId: number; x: number; y: number; px: number; py: number } | null>(null);
  const activePointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchStartRef = useRef<{ d: number; z: number; wx: number; wy: number } | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panRef = useRef(pan);
  useEffect(() => { panRef.current = pan; }, [pan]);
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(1);
  useEffect(() => { zoomRef.current = zoom; }, [zoom]);
  // Panning can fire many pointer events per frame. Update only the canvas
  // transform during the gesture so a large expanded map does not rerender
  // every node (and starve the shared dashboard controls of input time).
  const applyCanvasTransform = (nextPan = panRef.current, nextZoom = zoomRef.current) => {
    if (canvasRef.current) {
      canvasRef.current.style.transform = `translate3d(${nextPan.x}px, ${nextPan.y}px, 0) scale(${nextZoom})`;
    }
  };
  // Refs for slider containers — used for native wheel listeners
  const vSliderRef = useRef<HTMLDivElement>(null);
  const hSliderRef = useRef<HTMLDivElement>(null);
  const junior = assessment.track === "junior";

  // Wheel zoom stays local to the viewport. Pointer gestures are handled with
  // pointer capture on the viewport itself so they cannot leave global input
  // listeners or pointer-events state behind.
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    // ── WHEEL — zoom toward cursor (skip if over slider) ─────────────
    const onW = (e: WheelEvent) => {
      if (!e.cancelable) return;
      // Don't zoom when user scrolls over the navigation sliders
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      e.preventDefault();
      const bd = vp.getBoundingClientRect();
      const px = e.clientX - bd.left, py = e.clientY - bd.top;
      const cz = zoomRef.current;
      const nz = Math.max(0.35, Math.min(2.2, cz * (e.deltaY < 0 ? 1.1 : 0.9)));
      const cp = panRef.current;
      const np = { x: px - ((px - cp.x) / cz) * nz, y: py - ((py - cp.y) / cz) * nz };
      zoomRef.current = nz; panRef.current = np; setZoom(nz); setPan(np);
    };

    vp.addEventListener("wheel", onW, { passive: false });
    return () => {
      vp.removeEventListener("wheel", onW);
    };
  }, []);

  const mindMap = useMemo(() => {
    const makeCategory = (roadmap: Roadmap, group: string): MindNode => {
      if (group === "skill") return {
        id: `category:${group}:${roadmap.id}`,
        label: roadmap.title,
        kind: "skill",
        roadmap,
        children: [
          { id: `project:${group}:${roadmap.id}`, label: `Mini project · ${roadmap.project}`, kind: "branch", roadmap },
          { id: `plan:${group}:${roadmap.id}`, label: "30-day practice plan", kind: "branch", roadmap, children: roadmap.route.map((step, index) => ({ id: `plan:${group}:${roadmap.id}:${index}`, label: `Week ${index + 1} · ${step}`, kind: "detail" as const, roadmap })) },
          { id: `skills:${group}:${roadmap.id}`, label: "Skills to practice", kind: "branch", roadmap, children: roadmap.skills.map((skill, index) => ({ id: `skill:${group}:${roadmap.id}:${index}`, label: skill, kind: "topic" as const, roadmap })) },
        ],
      };
      const programs = getProgramChoices(roadmap, isGraduate, junior);
      const makeProgramNode = (program: ProgramChoice, idPrefix: string): MindNode => ({
        id: `${idPrefix}:program:${program.id}`,
        label: program.title,
        subtitle: durationSummary(program.duration),
        kind: "program",
        roadmap,
        program,
        children: [
          { id: `${idPrefix}:duration:${program.id}`, label: `Typical duration · ${program.duration}`, kind: "detail", roadmap, program },
          { id: `${idPrefix}:study:${program.id}`, label: "Subjects / topics to study", kind: "branch", roadmap, program, children: program.study.map((topic, index) => ({ id: `${idPrefix}:study-topic:${program.id}:${index}`, label: topic, kind: "topic" as const, roadmap, program })) },
          { id: `${idPrefix}:work:${program.id}`, label: "What the work can involve", kind: "detail", roadmap, program },
          { id: `${idPrefix}:career:${program.id}`, label: "Possible roles", kind: "branch", roadmap, program, children: program.roles.map((role, index) => ({ id: `${idPrefix}:career-role:${program.id}:${index}`, label: role, kind: "career" as const, roadmap, program })) },
          ...(program.nextProgramIds?.length ? [{ id: `${idPrefix}:next:${program.id}`, label: "After MBBS · explore MD / MS specialties", kind: "branch" as const, roadmap, program, children: program.nextProgramIds.map((nextId) => programs.find((candidate) => candidate.id === nextId)).filter((nextProgram): nextProgram is ProgramChoice => Boolean(nextProgram)).map((nextProgram) => makeProgramNode(nextProgram, `${idPrefix}:after:${program.id}`)) }] : []),
        ],
      });
      const subjectNodes = roadmap.subjects.slice(0, 5).map((subject, index): MindNode => {
        const relatedIds = SUBJECT_PROGRAM_IDS[roadmap.id]?.[index];
        const relatedPrograms = relatedIds
          ? relatedIds.map((id) => programs.find((program) => program.id === id)).filter((program): program is ProgramChoice => Boolean(program))
          : programs;
        return {
          id: `subject:${group}:${roadmap.id}:${index}`,
          label: subject,
          subtitle: "Part of subject combinations · check entry rules",
          kind: "subject",
          roadmap,
          children: relatedPrograms.length ? [{ id: `subject-course-route:${group}:${roadmap.id}:${index}`, label: `Linked courses & fields (${relatedPrograms.length})`, kind: "branch" as const, roadmap, children: relatedPrograms.map((program) => makeProgramNode(program, `subject:${group}:${roadmap.id}:${index}`)) }] : [{ id: `subject-no-route:${group}:${roadmap.id}:${index}`, label: "No mapped course route yet · check with a counsellor", kind: "detail" as const, roadmap }],
        };
      });
      const courseChildren = programs.map((program) => makeProgramNode(program, `category:${group}:${roadmap.id}`));
      return {
        id: `category:${group}:${roadmap.id}`,
        label: roadmap.title,
        kind: group === "suggested" ? "recommended" : group === "skill" ? "skill" : "category",
        roadmap,
        children: [
          ...subjectNodes,
          { id: `courses:${group}:${roadmap.id}`, label: `Courses & diploma choices (${courseChildren.length})`, kind: "branch", roadmap, children: courseChildren },
          { id: `careers:${group}:${roadmap.id}`, label: `Possible roles (${roadmap.roles.length})`, kind: "branch", roadmap, children: roadmap.roles.map((role, index) => ({ id: `career-overview:${group}:${roadmap.id}:${index}`, label: role, kind: "career" as const, roadmap })) },
        ],
      };
    };
    return {
      id: "root",
      label: "Brainorax study and skill guide",
      kind: "root" as const,
      children: [
        { id: "group:suggested", label: isGraduate ? "Directions from your reflection" : "Your 4 study directions to explore first", kind: "group" as const, children: isGraduate
          ? recommendedIds.map((id) => makeCategory(roadmaps.find((path) => path.id === id)!, "suggested"))
          : FOUR_PATHWAYS.map((pathway) => {
            const routes = pathway.routes.map((id) => roadmaps.find((path) => path.id === id)).filter((path): path is Roadmap => Boolean(path));
            return { id: `recommended-pathway:${pathway.id}`, label: pathway.label, subtitle: "Study direction · choose this for the complete pathway guide, or open a field below", kind: "recommended" as const, roadmap: makePathwayRoadmap(pathway.id, pathway.label, routes), children: routes.map((path) => makeCategory(path, "suggested")) };
          }) },
        { id: "group:other", label: isGraduate ? "Explore other career directions" : "Browse all four study pathways", kind: "group" as const, children: isGraduate
          ? otherCategoryPaths.map((path) => makeCategory(path, "other"))
          : FOUR_PATHWAYS.map((pathway) => {
            const routes = pathway.routes.map((id) => roadmaps.find((path) => path.id === id)).filter((path): path is Roadmap => Boolean(path));
            return { id: `pathway:${pathway.id}`, label: pathway.label, subtitle: "Choose this for the complete pathway guide, or open a field below", kind: "category" as const, roadmap: makePathwayRoadmap(pathway.id, pathway.label, routes), children: routes.map((path) => makeCategory(path, "other")) };
          }) },
        { id: "group:skills", label: `Build ${skillPaths.length} practical skills`, kind: "group" as const, children: skillPaths.map((path) => makeCategory(path, "skill")) },
      ],
    } satisfies MindNode;
  }, [isGraduate, junior, otherCategoryPaths, recommendedIds, report, roadmaps, skillPaths]);
  const mindMapIndex = useMemo(() => {
    const index = new Map<string, { node: MindNode; parentId: string | null }>();
    const visit = (node: MindNode, parentId: string | null) => {
      index.set(node.id, { node, parentId });
      node.children?.forEach((child) => visit(child, node.id));
    };
    visit(mindMap, null);
    return index;
  }, [mindMap]);
  const layout = useMemo(() => layoutMindMap(mindMap, new Set(expandedIds)), [mindMap, expandedIds]);
  // Native wheel listeners on sliders — pan the map, NEVER zoom.
  useEffect(() => {
    const vs = vSliderRef.current;
    const hs = hSliderRef.current;
    if (!vs && !hs) return;
    const onVWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const h = layout.height * zoomRef.current;
      const step = Math.max(20, Math.round(h / 20));
      const newY = Math.max(-h, Math.min(0, panRef.current.y - (e.deltaY > 0 ? step : -step)));
      const nextPan = { x: panRef.current.x, y: newY };
      panRef.current = nextPan; setPan(nextPan);
    };
    const onHWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const w = layout.width * zoomRef.current;
      const step = Math.max(20, Math.round(w / 20));
      const newX = Math.max(-w, Math.min(0, panRef.current.x - (e.deltaY > 0 ? step : -step)));
      const nextPan = { x: newX, y: panRef.current.y };
      panRef.current = nextPan; setPan(nextPan);
    };
    vs?.addEventListener("wheel", onVWheel, { passive: false });
    hs?.addEventListener("wheel", onHWheel, { passive: false });
    return () => {
      vs?.removeEventListener("wheel", onVWheel);
      hs?.removeEventListener("wheel", onHWheel);
    };
  }, [layout]);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(([entry]) => {
      setViewportSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const focusId = expandedIds.at(-1) || "root";
    const focused = layout.nodes.find(({ node }) => node.id === focusId);
    if (!focused) return;

    const openedChildren = layout.edges
      .filter(({ from }) => from.id === focusId)
      .map(({ to }) => layout.nodes.find(({ node }) => node.id === to.id))
      .filter((item): item is (typeof layout.nodes)[number] => Boolean(item));
    const focusNodes = openedChildren.length ? openedChildren : [focused];
    const focusX = focusNodes.reduce((sum, item) => sum + item.x + NODE_WIDTH / 2, 0) / focusNodes.length;
    const minY = Math.min(...focusNodes.map((item) => item.y));
    const maxY = Math.max(...focusNodes.map((item) => item.y + NODE_HEIGHT));
    const focusY = (minY + maxY) / 2;
    const isMobile = window.innerWidth <= 640;
    const nextZoom = isMobile && !mobileViewInitialized.current ? 0.72 : zoomRef.current;
    if (isMobile && !mobileViewInitialized.current) {
      mobileViewInitialized.current = true;
      setZoom(nextZoom);
    }
    const marginX = Math.min(64, viewport.clientWidth * .12);
    const marginY = Math.min(64, viewport.clientHeight * .12);
    const minPanX = Math.min(0, viewport.clientWidth - layout.width * nextZoom) - marginX;
    const maxPanX = Math.max(marginX, viewport.clientWidth - marginX);
    const minPanY = Math.min(0, viewport.clientHeight - layout.height * nextZoom) - marginY;
    const maxPanY = Math.max(marginY, viewport.clientHeight - marginY);
    setPan({
      x: Math.max(minPanX, Math.min(maxPanX, viewport.clientWidth / 2 - focusX * nextZoom)),
      y: Math.max(minPanY, Math.min(maxPanY, viewport.clientHeight / 2 - focusY * nextZoom)),
    });
  }, [expandedIds, layout, viewportSize]);
  const activeRoadmap = selectedRoadmap;
  useEffect(() => {
    if (autoDownloadHandled.current || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("downloadRoadmap") !== "1") return;
    autoDownloadHandled.current = true;
    const assessmentId = params.get("assessmentId");
    const categoryId = params.get("roadmapId");
    if (assessmentId !== assessment.id || !categoryId) {
      setPdfError("This saved roadmap does not match the currently opened assessment.");
      return;
    }
    const roadmap = [...roadmaps, ...skillPaths].find((item) => item.id === categoryId) || (() => {
      const pathway = FOUR_PATHWAYS.find((item) => `pathway-${item.id}` === categoryId);
      if (!pathway) return undefined;
      const routes = pathway.routes.map((id) => roadmaps.find((item) => item.id === id)).filter((item): item is Roadmap => Boolean(item));
      return makePathwayRoadmap(pathway.id, pathway.label, routes);
    })();
    if (!roadmap) {
      setPdfError("This roadmap category is not available for your account.");
      return;
    }
    void fetch(`/api/account/roadmap-pdfs?${new URLSearchParams({ assessmentId, categoryId })}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as { error?: string };
        if (!response.ok) throw new Error(result.error || "This saved roadmap is no longer available.");
        setSelectedRoadmap(roadmap);
        setSkipSavedLinkUpdate(true);
        setPendingAutoDownload(categoryId);
      })
      .catch((error: unknown) => setPdfError(error instanceof Error ? error.message : "This saved roadmap is no longer available."));
  }, [assessment.id, roadmaps, skillPaths]);
  useEffect(() => {
    setPreviewOpen(false);
    if (!preparedPdf) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(preparedPdf.blob);
    setPreviewUrl(url);
    setPreviewOpen(false);
    return () => URL.revokeObjectURL(url);
  }, [preparedPdf]);
  useEffect(() => {
    setPreparedPdf(null);
    setPdfError("");
    setPreviewOpen(false);
    setPdfScope("category");
    setSelectedRouteIds([]);
  }, [activeRoadmap?.id]);

  function toggleNode(node: MindNode) {
    if (downloading) return;
    if (node.children?.length) {
      // Prune only nodes that are currently expanded. Walking every descendant
      // of every sibling also walks large, collapsed course trees on each tap,
      // which can block the shared dashboard while the guide is open.
      const isWithinBranch = (candidateId: string, branchId: string) => {
        let entry = mindMapIndex.get(candidateId);
        while (entry) {
          if (entry.node.id === branchId) return true;
          entry = entry.parentId ? mindMapIndex.get(entry.parentId) : undefined;
        }
        return false;
      };
      setExpandedIds((current) => {
        if (current.includes(node.id)) return current.filter((id) => !isWithinBranch(id, node.id));

        // Keep the canvas responsive by expanding one sibling branch at a
        // time. Closing the old branch also clears its nested expansions.
        const parentId = mindMapIndex.get(node.id)?.parentId;
        const siblings = parentId ? mindMapIndex.get(parentId)?.node.children || [] : [];
        const siblingIds = siblings.map((sibling) => sibling.id);
        return [...current.filter((id) => !siblingIds.some((siblingId) => isWithinBranch(id, siblingId))), node.id];
      });
    }
    if (node.roadmap) {
      setSelectedRoadmap(node.roadmap);
    } else if (node.kind === "group") {
      setSelectedRoadmap(null);
    }
  }

  const activeRoutes: PdfRoute[] = activeRoadmap ? (activeRoadmap.pathways || [activeRoadmap]).flatMap((routeRoadmap) => getProgramChoices(routeRoadmap, isGraduate, junior).map((program) => ({ key: `${routeRoadmap.id}:${program.id}`, roadmap: routeRoadmap, program }))) : [];
  const activePrograms = activeRoutes.map((route) => route.program);
  const programsForPdf = pdfScope === "selected" ? activeRoutes.filter((route) => selectedRouteIds.includes(route.key)) : activeRoutes;
  const pdfChosenProgram = pdfScope === "selected" && programsForPdf.length === 1 ? programsForPdf[0].program : null;
  const pdfSelectionKey = pdfScope === "selected" ? `selected:${[...selectedRouteIds].sort().join(",")}` : "category";
  const hasCurrentPdf = Boolean(preparedPdf && preparedPdf.categoryId === activeRoadmap?.id && preparedPdf.selectionKey === pdfSelectionKey && preparedPdf.language === pdfLanguage);
  const practiceMode = Boolean(activeRoadmap?.id.startsWith("practice-"));
  const clampZoom = (value: number) => Math.max(.35, Math.min(2.2, value));
  // Keep panning free in every direction. A map with deep branches can be
  // larger than the viewport, so clamping to its current bounds makes some
  // parts impossible to bring into view on mouse or touch.
  const clampPan = (x: number, y: number) => ({ x, y });
  const zoomAt = (nextZoom: number, screenX?: number, screenY?: number) => {
    const viewport = viewportRef.current;
    const safeZoom = clampZoom(nextZoom);
    if (!viewport) { setZoom(safeZoom); return; }
    const x = screenX ?? viewport.clientWidth / 2;
    const y = screenY ?? viewport.clientHeight / 2;
    setPan((current) => clampPan(x - ((x - current.x) / zoom) * safeZoom, y - ((y - current.y) / zoom) * safeZoom));
    setZoom(safeZoom);
  };
  const resetView = () => { setZoom(window.innerWidth <= 640 ? .72 : 1); setPan({ x: 0, y: 0 }); };
  const generateTranslatedRoadmapPdf = async (roadmap: Roadmap, programs: PdfRoute[], chosenProgram: ProgramChoice | null, selectionKey: string, language: "en" | "hi" | "hinglish", saveLink = true) => {
    const isTranslated = language !== "en";
    const copy = ["Career exploration guide", "Study and career exploration", "Why explore this direction", "Study route", "Subjects to explore", "Learning focus", "Skills to build", "First practical activity", "What to verify before choosing", "Course and career pathways", "What the work can involve", "Eligibility and entry checks", "Course / qualification duration", "Subjects and learning focus", "Adaptable study routine", "Steps toward work", "Possible first roles", "Career progression", "Official eligibility references", "Before applying: education fraud awareness", "Practical safety", "These official pages help verify current eligibility. Requirements can change by course, institution and intake; confirm the current notice before applying.", "This guide supports exploration. It does not guarantee admission or employment.", "A flexible starting routine: 30–45 minutes on four or five days a week alongside schoolwork. Try one activity, then review what was difficult.", "A flexible starting routine: 45–60 minutes on four or five days a week. Review progress weekly and adapt to your responsibilities and the current syllabus.", "A flexible starting routine: 60–90 focused minutes on five days each week, with one weekly review. Adjust the pace to your responsibilities and current syllabus.", "Check the current entry route and prerequisites", "Study core topics", "Complete supervised practical work, projects or internships when required", "Build evidence for relevant roles", "Verify recognition, registration and current vacancies before applying", "Pathway", "Study plan", "Page", "Class 9–10: your next study step", "For medical study, compare the Science subjects required by the current official notice and check NEET-UG eligibility before selecting subjects.", "For engineering, check the current course prospectus for Mathematics and Science requirements; compare a diploma route with Class 11–12 before deciding.", "For commerce and business, explore Accountancy, Business Studies and Economics; check the specific course rules because some programs also value or require Mathematics.", "Law and civil-service routes do not all require one school stream. Choose subjects you can study well, build reading and writing skills, and verify the later degree or exam rules.", "For a technical diploma, compare recognized post-Class-10 entry, branch subjects, workshop practice and later study eligibility with the Class 11–12 route.", "For design and media, subject rules differ across institutes. Check the current prospectus and start a small portfolio using original work.", "Compare the subject combinations your board offers with the current entry rules for this course. Keep a second route open until you confirm eligibility.", "Check the institution, course, campus and study mode through the applicable official regulator. A logo or accreditation badge in an advertisement is not proof.", "Confirm written offer conditions and independently find official contact details before paying.", "Keep the advertisement, messages, offer letter and payment receipt. Never share an OTP, password, card PIN or banking login.", "If online payment fraud happens in India, report promptly at 1930 or cybercrime.gov.in. Elsewhere, use your country's official reporting service.", "Verify before sharing documents or making a payment", "Use current official information", "Mind-map route", "Study direction", "Selected routes", "Complete category guide", "Choose specific routes (up to 3)", "Choose one to three routes to build a combined guide.", "Choose at least one route, up to three.", "Pathway overview", "Practical next steps", "About this direction", "Category guide", "Selected pathways guide"];
    copy.push("Class 9–10: your next study step", "Verify the institution and qualification through the relevant official source before sharing documents or paying fees. Keep written offers and receipts, and never share an OTP, password, card PIN or banking login.");
    const juniorStep = (program: ProgramChoice) => {
      if (!junior) return "";
      const title = program.title.toLowerCase();
      if (/mbbs|doctor|medical|nurs|pharmacy|allied health|clinical/.test(title)) return copy[35];
      if (/engineering|technology|software/.test(title)) return copy[36];
      if (/commerce|business|account|finance|entrepreneur|bba|ca|cs /.test(title)) return copy[37];
      if (/law|advocate|civil service|ias|ips|public service|humanities/.test(title)) return copy[38];
      if (/diploma|polytechnic|technician|vocational/.test(title)) return copy[39];
      if (/design|media|creative/.test(title)) return copy[40];
      return copy[41];
    };
    const categoryText = pdfScope === "category" ? [...new Map(programs.map((route) => [route.roadmap.id, route.roadmap])).values()].flatMap((route) => [route.title, route.why, ...route.route, ...route.subjects, route.study, ...route.skills, route.project, ...route.checks]) : [];
    const sourceStrings = [...new Set([...copy, roadmap.title, roadmap.group, roadmap.why, ...categoryText, ...programs.flatMap(({ roadmap: routeRoadmap, program }) => [routeRoadmap.title, program.title, program.duration, ...(program.study || []), ...(program.roles || []), ...(program.pathway || []), pathwayDescription(program), program.work || "", entryGuidance(program, junior, isGraduate), juniorStep(program), ...(program.sources || []).map((source) => source.label)])].filter((value) => value.trim()))];
    let translated = new Map<string, string>();
    if (isTranslated) {
      const translatedStrings: string[] = [];
      for (let start = 0; start < sourceStrings.length; start += 18) {
        const batch = sourceStrings.slice(start, start + 18);
        const response = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: batch, target: language }) });
        if (!response.ok) throw new Error("Translation service could not prepare this language.");
        const result = await response.json() as { translations?: string[]; translationFailed?: boolean };
        if (!Array.isArray(result.translations) || result.translations.length !== batch.length || result.translationFailed) throw new Error("Some roadmap text could not be translated. Please try again or choose another language.");
        translatedStrings.push(...result.translations);
      }
      translated = new Map(sourceStrings.map((value, index) => [value, translatedStrings[index]]));
    }
    const t = (value: string) => translated.get(value) || value;
    const { jsPDF } = await import("jspdf");
    const { default: html2canvas } = await import("html2canvas-pro");
    const schoolName = institution?.name || user.schoolName?.trim() || "Brainorax";
    const className = user.classGrade || (isGraduate ? "After Graduate" : junior ? "Class 9-10" : "Class 11-12");
    let logoData: string | null = null;
    if (institution?.logoUrl) { try { const response = await fetch(institution.logoUrl, { mode: "cors", credentials: "omit" }); if (response.ok) { const logoBlob = await response.blob(); logoData = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Logo unavailable")); reader.readAsDataURL(logoBlob); }); } } catch { /* Keep PDF generation available when a school logo is unreachable. */ } }
    const root = document.createElement("div"); root.setAttribute("aria-hidden", "true"); root.style.cssText = "position:fixed;left:0;top:0;z-index:-1;pointer-events:none;width:794px;color:#172033;font-family:Arial,'Noto Sans Devanagari',sans-serif"; document.body.appendChild(root);
    const pages: { page: HTMLDivElement; content: HTMLDivElement; footer: HTMLDivElement }[] = [];
    const addPage = () => {
      const page = document.createElement("div"); page.style.cssText = "position:relative;width:794px;height:1123px;overflow:hidden;background:#fff;box-sizing:border-box;border-top:8px solid #4f46e5;color:#172033";
      const header = document.createElement("div"); header.style.cssText = "position:absolute;left:46px;right:46px;top:25px;height:70px;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #e0e7ff;padding-bottom:10px;box-sizing:border-box";
      const brand = document.createElement("div"); brand.style.cssText = "display:flex;align-items:center;gap:12px;min-width:0";
      if (logoData) { const img = document.createElement("img"); img.src = logoData; img.alt = ""; img.style.cssText = "width:54px;height:54px;object-fit:contain"; brand.appendChild(img); }
      const identity = document.createElement("div"); identity.innerHTML = `<div style="font-weight:800;font-size:19px;color:#1e293b">${escapePdfHtml(schoolName)}</div><div style="font-size:12px;color:#64748b">${escapePdfHtml(user.name)} · ${escapePdfHtml(className)}</div>`; brand.appendChild(identity); header.appendChild(brand);
      const docLabel = document.createElement("div"); docLabel.textContent = t("Career exploration guide"); docLabel.style.cssText = "font-size:12px;font-weight:700;color:#4338ca;text-align:right"; header.appendChild(docLabel); page.appendChild(header);
      const content = document.createElement("div"); content.style.cssText = "position:absolute;left:46px;right:46px;top:116px;bottom:68px;overflow:hidden;box-sizing:border-box;font-size:15px;line-height:1.5"; page.appendChild(content);
      const footer = document.createElement("div"); footer.style.cssText = "position:absolute;left:46px;right:46px;bottom:21px;height:28px;border-top:1px solid #cbd5e1;padding-top:8px;box-sizing:border-box;display:flex;justify-content:space-between;color:#64748b;font-size:11px"; page.appendChild(footer);
      root.appendChild(page); const entry = { page, content, footer }; pages.push(entry); return entry;
    };
    let currentPage = addPage();
    const addBlock = (element: HTMLElement) => {
      element.style.margin = "0 0 7px";
      currentPage.content.appendChild(element);
      if (currentPage.content.scrollHeight > currentPage.content.clientHeight + 2 && currentPage.content.children.length > 1) {
        element.remove();
        const previous = currentPage.content.lastElementChild as HTMLElement | null;
        const pairedHeading = previous && ["H1", "H2"].includes(previous.tagName) ? previous : null;
        pairedHeading?.remove();
        currentPage = addPage();
        if (pairedHeading) currentPage.content.appendChild(pairedHeading);
        currentPage.content.appendChild(element);
      }
      return element;
    };
    const addHeading = (label: string, level: "h1" | "h2" = "h2") => {
      const reserve = level === "h1" ? 90 : 58;
      if (currentPage.content.children.length && currentPage.content.scrollHeight + reserve > currentPage.content.clientHeight) currentPage = addPage();
      const element = document.createElement(level);
      element.textContent = t(label);
      element.style.cssText = level === "h1" ? "font-size:21px;line-height:1.2;margin:0 0 7px;color:#111827" : "font-size:15px;line-height:1.25;margin:7px 0 5px;color:#3730a3";
      addBlock(element);
    };
    const addParagraph = (label: string, value: string) => { const card = document.createElement("section"); card.style.cssText = "padding:9px 11px;border:1px solid #dbe3f0;border-left:3px solid #0891b2;border-radius:9px;background:#f8fafc"; const title = document.createElement("h3"); title.textContent = t(label); title.style.cssText = "font-size:12px;line-height:1.25;margin:0 0 4px;color:#475569;font-weight:800"; card.appendChild(title); const text = document.createElement("p"); text.textContent = t(value); text.style.cssText = "font-size:12px;line-height:1.35;margin:0;white-space:pre-wrap"; card.appendChild(text); addBlock(card); };
    const addBullets = (label: string, values: string[]) => { if (!values.length) return; addHeading(label); for (const value of values) { const item = document.createElement("div"); item.textContent = `• ${t(value)}`; item.style.cssText = "padding:5px 8px;margin:0 0 4px;border:1px solid #e0e7ff;border-radius:8px;background:#fff;font-size:12px;line-height:1.3"; addBlock(item); } };
    const addSteps = (label: string, values: string[]) => { if (!values.length) return; addHeading(label); values.forEach((value, index) => { const item = document.createElement("div"); item.style.cssText = "display:flex;gap:8px;padding:5px 8px;margin:0 0 4px;border:1px solid #ddd6fe;border-radius:8px;background:#fff;font-size:12px;line-height:1.3"; const number = document.createElement("b"); number.textContent = String(index + 1); number.style.cssText = "flex:0 0 20px;height:20px;border-radius:50%;background:#7c3aed;color:white;text-align:center;line-height:20px;font-size:11px"; item.appendChild(number); const text = document.createElement("span"); text.textContent = t(value); item.appendChild(text); addBlock(item); }); };
    const addFlowDiagram = (label: string, title: string, branches: { title: string; steps: string[] }[]) => {
      addHeading(label);
      const chunks = branches.length ? Array.from({ length: Math.ceil(branches.length / 5) }, (_, index) => branches.slice(index * 5, index * 5 + 5)) : [[]];
      for (const chunk of chunks) {
        const diagram = document.createElement("section");
        diagram.style.cssText = "padding:9px;border:1px solid #c7d2fe;border-radius:11px;background:linear-gradient(120deg,#eef2ff,#ecfeff)";
        const rootNode = document.createElement("div"); rootNode.textContent = t(title); rootNode.style.cssText = "display:inline-block;padding:6px 9px;border-radius:8px;background:#4f46e5;color:white;font-size:11px;font-weight:800"; diagram.appendChild(rootNode);
        const branchWrap = document.createElement("div"); branchWrap.style.cssText = "display:grid;grid-template-columns:1fr;gap:5px;margin:6px 0 0 12px;padding-left:9px;border-left:2px solid #818cf8";
        for (const branch of chunk) {
          const branchBox = document.createElement("div"); branchBox.style.cssText = "padding:5px 7px;border:1px solid #a5b4fc;border-radius:8px;background:#fff";
          const branchTitle = document.createElement("div"); branchTitle.textContent = `↳ ${t(branch.title)}`; branchTitle.style.cssText = "font-size:10px;font-weight:800;color:#312e81"; branchBox.appendChild(branchTitle);
          if (branch.steps.length) { const flow = document.createElement("div"); flow.style.cssText = "margin:3px 0 0 10px;padding-left:7px;border-left:1px solid #22d3ee;color:#334155;font-size:9px;line-height:1.3"; flow.textContent = branch.steps.map((step) => t(step)).join("  →  "); branchBox.appendChild(flow); }
          branchWrap.appendChild(branchBox);
        }
        diagram.appendChild(branchWrap); addBlock(diagram);
      }
    };
    const addSources = (routeRoadmap: Roadmap, program: ProgramChoice) => { const sources = getOfficialSources(routeRoadmap, program); addHeading(`${t("Official eligibility references")} · ${sourceReferenceDate()}`); const note = document.createElement("p"); note.textContent = t("These official pages help verify current eligibility. Requirements can change by course, institution and intake; confirm the current notice before applying."); note.style.cssText = "font-size:12px;color:#475569;margin:0 0 6px"; addBlock(note); for (const source of sources) { const link = document.createElement("a"); link.textContent = t(source.label); link.href = source.url; link.target = "_blank"; link.rel = "noreferrer"; link.dataset.pdfLink = "true"; link.style.cssText = "display:block;margin:0 0 5px;color:#4338ca;font-size:12px;text-decoration:underline"; addBlock(link); } };
    try {
      const banner = document.createElement("div"); banner.style.cssText = "padding:14px 16px;border-radius:12px;background:linear-gradient(115deg,#4f46e5,#0891b2);color:white"; banner.innerHTML = `<div style="font-weight:800;font-size:11px;letter-spacing:.08em;text-transform:uppercase">${escapePdfHtml(t(roadmap.group))}</div><div style="font-weight:800;font-size:23px;line-height:1.2;margin-top:5px">${escapePdfHtml(t(roadmap.title))}</div><div style="font-size:11px;margin-top:5px">${escapePdfHtml(new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString("en-IN"))}</div>`; addBlock(banner);
      addParagraph("About this direction", roadmap.why);
      addFlowDiagram("Mind-map route", roadmap.title, programs.map(({ roadmap: routeRoadmap, program }) => ({ title: `${routeRoadmap.title} · ${program.title}`, steps: program.pathway || routeRoadmap.route.slice(0, 5) })));
      if (pdfScope === "category") {
        for (const routeRoadmap of [...new Map(programs.map((route) => [route.roadmap.id, route.roadmap])).values()]) {
          if (routeRoadmap.id !== roadmap.id) addHeading(routeRoadmap.title, "h1");
          addParagraph("Why explore this direction", routeRoadmap.why);
          addSteps("Study route", routeRoadmap.route);
          addBullets("Subjects to explore", routeRoadmap.subjects);
          addParagraph("Learning focus", routeRoadmap.study);
          addBullets("Skills to build", routeRoadmap.skills);
          addParagraph("First practical activity", routeRoadmap.project);
          addBullets("What to verify before choosing", routeRoadmap.checks);
        }
      }
      for (let index = 0; index < programs.length; index++) {
        const { roadmap: routeRoadmap, program } = programs[index];
        addHeading(`${t("Pathway")} ${index + 1}: ${t(routeRoadmap.title)} · ${t(program.title)}`, "h1");
        addParagraph("Pathway overview", pathwayDescription(program));
        if (program.work) addParagraph("What the work can involve", program.work);
        if (junior) addParagraph(t("Class 9–10: your next study step"), juniorStep(program));
        addBullets("Subjects and learning focus", program.study);
        addParagraph("Course / qualification duration", program.duration);
        addParagraph("Eligibility and entry checks", entryGuidance(program, junior, isGraduate));
        addSteps("Practical next steps", program.pathway || ["Check the current entry route and prerequisites", `Study core topics: ${program.study.slice(0, 2).join(" and ")}`, "Complete supervised practical work, projects or internships when required", `Build evidence for relevant roles such as ${program.roles.slice(0, 2).join(" or ")}`, "Verify recognition, registration and current vacancies before applying"]);
        addBullets("Possible first roles", program.roles);
        addSources(routeRoadmap, program);
      }
      addParagraph("Practical safety", copy[copy.length - 1]);
      for (let index = 0; index < pages.length; index++) pages[index].footer.innerHTML = `<span>${escapePdfHtml(schoolName)} · ${escapePdfHtml(t("Career exploration guide"))}</span><span>${index + 1} / ${pages.length}</span>`;
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      await document.fonts.ready;
      await Promise.all(Array.from(root.querySelectorAll("img")).map((image) => image.decode().catch(() => undefined)));
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true }); const pdfWidth = pdf.internal.pageSize.getWidth(); const pdfHeight = pdf.internal.pageSize.getHeight(); let devanagariFont: string | null = null;
      if (language !== "en") { const response = await fetch("/fonts/NotoSansDevanagari-Regular.ttf", { cache: "force-cache" }); if (!response.ok) throw new Error("Hindi PDF font could not be loaded."); const fontData = await response.arrayBuffer(); const browserFont = await new FontFace("Noto Sans Devanagari", fontData).load(); document.fonts.add(browserFont); const bytes = new Uint8Array(fontData); let binary = ""; for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192)); pdf.addFileToVFS("NotoSansDevanagari-Regular.ttf", btoa(binary)); pdf.addFont("NotoSansDevanagari-Regular.ttf", "NotoSansDevanagari", "normal"); devanagariFont = "NotoSansDevanagari"; }
      for (let index = 0; index < pages.length; index++) { if (index > 0) pdf.addPage(); const page = pages[index].page; const canvas = await html2canvas(page, { backgroundColor: "#ffffff", scale: 1.6, useCORS: true, logging: false, width: 794, height: 1123 }); pdf.addImage(canvas.toDataURL("image/jpeg", 0.93), "JPEG", 0, 0, pdfWidth, pdfHeight, undefined, "FAST"); pdf.setFont(language === "en" ? "helvetica" : devanagariFont || "helvetica", "normal"); pdf.setFontSize(8); const searchableText = page.innerText.replace(/\s+/g, " ").trim(); pdf.text(searchableText, 1, 1, { renderingMode: "invisible", maxWidth: pdfWidth - 2 }); for (const anchor of Array.from(page.querySelectorAll<HTMLAnchorElement>("a[data-pdf-link]"))) { const rect = anchor.getBoundingClientRect(); const pageRect = page.getBoundingClientRect(); const x = Math.max(0, (rect.left - pageRect.left) * pdfWidth / 794); const y = Math.max(0, (rect.top - pageRect.top) * pdfHeight / 1123); const width = Math.min(pdfWidth - x, rect.width * pdfWidth / 794); const height = Math.min(pdfHeight - y, Math.max(2, rect.height * pdfHeight / 1123)); if (width > 0 && height > 0) pdf.link(x, y, width, height, { url: anchor.href }); } }
      pdf.setProperties({ title: "Career Roadmap", subject: "Study and career exploration", creator: "Brainorax" }); const safe = (value: string) => value.trim().replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, ""); const suffix = language === "hi" ? "Hindi" : language === "hinglish" ? "Hinglish" : "English"; const routeSuffix = selectionKey === "category" ? "" : programs.length === 1 ? `_${safe(programs[0].program.title)}` : `_Selected_${programs.length}_Paths`; const filename = `${safe(schoolName)}_${safe(user.name)}_${safe(roadmap.title)}${routeSuffix}_${suffix}_Career_Roadmap.pdf`; const blob = pdf.output("blob"); if (blob.size < 100) throw new Error("The generated PDF is empty."); setPreparedPdf({ blob, filename, categoryId: roadmap.id, selectionKey, language }); downloadRoadmapFile(blob, filename); try { if (saveLink && selectionKey === "category") await saveRoadmapPdf({ userId: user.id, assessmentId: assessment.id, categoryId: roadmap.id, categoryName: roadmap.title }); } catch (storageError) { console.error("Roadmap PDF downloaded but account storage failed:", storageError); }
    } finally { root.remove(); }
  };
  const generateRoadmapPdf = async () => {
    if (!activeRoadmap) return;
    const roadmapToGenerate = activeRoadmap;
    const shouldPreserveSavedLink = skipSavedLinkUpdate;
    setSkipSavedLinkUpdate(false);
    setDownloading(true);
    setPdfError("");
    try {
      if (pdfScope === "selected" && (programsForPdf.length < 1 || programsForPdf.length > 3)) throw new Error("Choose one to three routes for a combined guide, or select the complete category guide.");
      await generateTranslatedRoadmapPdf(roadmapToGenerate, programsForPdf, pdfChosenProgram, pdfSelectionKey, pdfLanguage, !shouldPreserveSavedLink);
    } catch (error) {
      console.error("Career roadmap PDF generation failed:", error);
      setPdfError(error instanceof Error ? error.message : "We couldn't generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };
  useEffect(() => {
    generateRoadmapPdfRef.current = generateRoadmapPdf;
  }, [generateRoadmapPdf]);

  useEffect(() => {
    if (!pendingAutoDownload || activeRoadmap?.id !== pendingAutoDownload || downloading || !institutionReady) return;
    setPendingAutoDownload(null);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.delete("roadmapId");
      params.delete("downloadRoadmap");
      const query = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }
    void generateRoadmapPdfRef.current?.();
  }, [activeRoadmap?.id, pendingAutoDownload, downloading, institutionReady]);
  function downloadRoadmapFile(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  const downloadPreparedRoadmapPdf = () => {
    if (!preparedPdf || preparedPdf.categoryId !== activeRoadmap?.id || preparedPdf.selectionKey !== pdfSelectionKey || preparedPdf.language !== pdfLanguage) return;
    downloadRoadmapFile(preparedPdf.blob, preparedPdf.filename);
  };

  const expandedSet = new Set(expandedIds);
  return <section className="no-print flex h-full min-h-0 flex-col gap-2 text-slate-900">
    <div className="shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center justify-between gap-2 p-2 sm:p-3 md:px-4 md:py-2.5">
        <div className="min-w-0"><p className="text-[9px] font-black uppercase tracking-[.14em] text-indigo-700 sm:text-[10px] sm:tracking-[.18em]">Personal career mind map</p><h2 className="mt-0.5 text-sm font-black sm:text-lg">Explore your career branches</h2><p className="mt-0.5 hidden max-w-3xl text-xs leading-4 text-slate-600 sm:block">Open a study direction to explore subjects, eligibility and career paths.</p></div>
        <div className="flex shrink-0 items-center justify-between gap-0.5 rounded-xl border border-slate-200 bg-slate-50 p-0.5 shadow-sm sm:gap-1 sm:p-1" aria-label="Mind map zoom controls">
        <button type="button" onClick={() => zoomAt(zoom / 1.2)} className="h-7 w-7 rounded-lg text-base font-bold text-slate-800 hover:bg-indigo-50 sm:h-8 sm:w-9 sm:text-lg" aria-label="Zoom out">−</button>
        <span className="min-w-9 text-center text-[10px] font-bold text-slate-600 sm:min-w-11 sm:text-xs" aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={() => zoomAt(zoom * 1.2)} className="h-7 w-7 rounded-lg text-base font-bold text-slate-800 hover:bg-indigo-50 sm:h-8 sm:w-9 sm:text-lg" aria-label="Zoom in">+</button>
        <button type="button" onClick={resetView} className="rounded-lg px-1.5 py-1 text-[10px] font-bold text-indigo-700 hover:bg-indigo-50 sm:px-2 sm:py-1.5 sm:text-xs">Reset</button>
      </div>
      </header>
      <p className="hidden border-t border-slate-100 bg-slate-50 px-4 py-1.5 text-[10px] leading-4 text-slate-600 sm:block">Drag to move · pinch or use zoom controls · click a node to expand.</p>
    </div>
    <div className="flex min-h-[250px] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:min-h-0">
    {/* row: canvas viewport + vertical scroll slider */}
    <div className="flex min-h-0 flex-1">
    <div ref={viewportRef}
      className="relative min-h-0 flex-1 overflow-hidden bg-white select-none"
      style={{ touchAction: "none", cursor: "grab" }}
      onPointerDown={(e) => {
        // Node presses are clicks. Capture only blank-canvas gestures so card
        // links, map nodes and the rest of the dashboard keep normal input.
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.closest('[data-mindmap-node="true"]')) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a cancelled pointer needs no pan */ }
        activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        dragMovedRef.current = false;
        const pointers = [...activePointersRef.current.values()];
        if (pointers.length >= 2) {
          panStartRef.current = null;
          const [a, b] = pointers;
          const distance = Math.hypot(b.x - a.x, b.y - a.y);
          const bounds = e.currentTarget.getBoundingClientRect();
          const cx = (a.x + b.x) / 2 - bounds.left;
          const cy = (a.y + b.y) / 2 - bounds.top;
          pinchStartRef.current = { d: distance, z: zoomRef.current, wx: (cx - panRef.current.x) / zoomRef.current, wy: (cy - panRef.current.y) / zoomRef.current };
        } else {
          panStartRef.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, px: panRef.current.x, py: panRef.current.y };
          pinchStartRef.current = null;
        }
      }}
      onPointerMove={(e) => {
        if (!activePointersRef.current.has(e.pointerId)) return;
        activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pointers = [...activePointersRef.current.values()];
        const pinch = pinchStartRef.current;
        if (pinch && pointers.length >= 2) {
          const [a, b] = pointers;
          const distance = Math.hypot(b.x - a.x, b.y - a.y);
          const nextZoom = Math.max(0.35, Math.min(2.2, pinch.z * distance / Math.max(1, pinch.d)));
          const bounds = e.currentTarget.getBoundingClientRect();
          const cx = (a.x + b.x) / 2 - bounds.left;
          const cy = (a.y + b.y) / 2 - bounds.top;
          const nextPan = { x: cx - pinch.wx * nextZoom, y: cy - pinch.wy * nextZoom };
          zoomRef.current = nextZoom; panRef.current = nextPan;
          applyCanvasTransform(nextPan, nextZoom); dragMovedRef.current = true;
          return;
        }
        const start = panStartRef.current;
        if (!start || start.pointerId !== e.pointerId) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!dragMovedRef.current && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) dragMovedRef.current = true;
        if (dragMovedRef.current) {
          const nextPan = { x: start.px + dx, y: start.py + dy };
          panRef.current = nextPan;
          applyCanvasTransform(nextPan);
        }
      }}
      onPointerUp={(e) => {
        activePointersRef.current.delete(e.pointerId);
        const remaining = [...activePointersRef.current.entries()];
        pinchStartRef.current = null;
        if (dragMovedRef.current) {
          setPan(panRef.current);
          setZoom(zoomRef.current);
        }
        if (remaining.length) {
          const [pointerId, point] = remaining[0];
          panStartRef.current = { pointerId, x: point.x, y: point.y, px: panRef.current.x, py: panRef.current.y };
        } else {
          panStartRef.current = null;
          window.setTimeout(() => { dragMovedRef.current = false; }, 0);
        }
      }}
      onPointerCancel={(e) => {
        activePointersRef.current.delete(e.pointerId);
        panStartRef.current = null;
        pinchStartRef.current = null;
        if (dragMovedRef.current) {
          setPan(panRef.current);
          setZoom(zoomRef.current);
        }
        window.setTimeout(() => { dragMovedRef.current = false; }, 0);
      }}
      onLostPointerCapture={(e) => {
        if (!activePointersRef.current.has(e.pointerId)) return;
        activePointersRef.current.delete(e.pointerId);
        panStartRef.current = null;
        pinchStartRef.current = null;
        if (dragMovedRef.current) {
          setPan(panRef.current);
          setZoom(zoomRef.current);
        }
        window.setTimeout(() => { dragMovedRef.current = false; }, 0);
      }}
      onClickCapture={(event) => {
        if (dragMovedRef.current) {
          event.preventDefault();
          event.stopPropagation();
          dragMovedRef.current = false;
        }
      }}>
      <div ref={canvasRef} className="absolute left-0 top-0 origin-top-left will-change-transform" style={{ width: layout.width, height: layout.height, transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})` }}>
        <svg aria-hidden="true" className="absolute inset-0 overflow-visible" width={layout.width} height={layout.height}>
          {layout.edges.map(({ from, to, color }) => { const sx = from.x + NODE_WIDTH; const sy = from.y + NODE_HEIGHT / 2; const ex = to.x; const ey = to.y + NODE_HEIGHT / 2; const curve = Math.max(48, (ex - sx) * .48); return <path key={`${from.id}->${to.id}`} d={`M ${sx} ${sy} C ${sx + curve} ${sy}, ${ex - curve} ${ey}, ${ex} ${ey}`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" className="mindmap-branch" />; })}
        </svg>
        {layout.nodes.map(({ node, x, y }) => {
          const open = expandedSet.has(node.id);
          const colors = NODE_COLORS[node.kind] || NODE_COLORS.default;
          return <button key={node.id} data-mindmap-node="true" type="button" onClick={() => toggleNode(node)} aria-expanded={node.children?.length ? open : undefined} className={`absolute z-10 flex items-center gap-2 rounded-xl border px-3 py-2 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${colors.node}`} style={{ position: "absolute", left: x, top: y, width: NODE_WIDTH, minHeight: NODE_HEIGHT, display: "flex", visibility: "visible", opacity: 1, pointerEvents: "auto", zIndex: 2, color: "#0f172a", backgroundColor: NODE_FILL[node.kind] || NODE_FILL.default, borderColor: NODE_BORDER[node.kind] || NODE_BORDER.default, borderStyle: "solid", borderWidth: 1 }} title={node.children?.length ? `${open ? "Collapse" : "Expand"} ${node.label}` : node.label}>
            {node.children?.length ? <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-black ${colors.icon}`}>{open ? "−" : "+"}</span> : <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${colors.dot}`} />}
            <span className="min-w-0">
              <span className="block line-clamp-2 text-[13px] font-semibold leading-4">{node.label}</span>
              {node.subtitle && <span className="mt-1 block line-clamp-2 text-[10px] font-medium leading-3 text-slate-600">{node.subtitle}</span>}
            </span>
          </button>;
        })}
      </div>
    </div>
    {/* Vertical scroll slider — right side (↑ up / ↓ down) */}
    <div
      ref={vSliderRef}
      className="flex shrink-0 flex-col items-center justify-center border-l border-slate-100 bg-slate-50 px-1 py-3"
      style={{ width: 22 }}
    >
      <span className="shrink-0 text-[8px] font-black text-indigo-400 select-none mb-1">▲</span>
      <input
        type="range"
        aria-label="Scroll up / down"
        min={0}
        max={Math.max(100, Math.round(layout.height * zoom))}
        step={Math.max(1, Math.round(layout.height * zoom / 100))}
        value={Math.round(Math.max(0, Math.min(layout.height * zoom, -pan.y)))}
        onChange={e => {
          const np = { x: panRef.current.x, y: -Number(e.target.value) };
          panRef.current = np; setPan(np);
        }}
        className="map-vslider"
        style={{
          writingMode: "vertical-lr",
          flex: 1,
          width: 10,
          cursor: "ns-resize",
          accentColor: "#6366f1",
        }}
      />
      <span className="shrink-0 text-[8px] font-black text-indigo-400 select-none mt-1">▼</span>
    </div>
    </div>{/* end flex row */}
    {/* Horizontal scroll slider — bottom (← left / right →) */}
    <div
      ref={hSliderRef}
      className="flex shrink-0 items-center gap-1.5 border-t border-slate-100 bg-slate-50 px-3 py-1.5"
      style={{ paddingRight: 30 }}
    >
      <span className="shrink-0 text-[8px] font-black text-indigo-400 select-none">◀</span>
      <input
        type="range"
        aria-label="Scroll left / right"
        min={0}
        max={Math.max(100, Math.round(layout.width * zoom))}
        step={Math.max(1, Math.round(layout.width * zoom / 100))}
        value={Math.round(Math.max(0, Math.min(layout.width * zoom, -pan.x)))}
        onChange={e => {
          const np = { x: -Number(e.target.value), y: panRef.current.y };
          panRef.current = np; setPan(np);
        }}
        className="w-full map-hslider"
        style={{ cursor: "ew-resize", accentColor: "#6366f1" }}
      />
      <span className="shrink-0 text-[8px] font-black text-indigo-400 select-none">▶</span>
    </div>
    {activeRoadmap && !practiceMode && <fieldset className="max-h-40 shrink-0 overflow-y-auto border-t border-slate-200 bg-slate-50 px-3 py-2 sm:px-5">
      <legend className="px-1 text-[11px] font-extrabold text-slate-800">PDF contents</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px]">
        <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-700"><input type="radio" name="roadmap-pdf-scope" checked={pdfScope === "category"} disabled={downloading} onChange={() => { setPdfScope("category"); setPdfError(""); }} />Complete {activeRoadmap.title} guide ({activePrograms.length} routes)</label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-700"><input type="radio" name="roadmap-pdf-scope" checked={pdfScope === "selected"} disabled={downloading} onChange={() => { setPdfScope("selected"); setPdfError(""); }} />Choose 1–3 routes for one combined PDF</label>
      </div>
      {pdfScope === "selected" && <>
        <div className="mt-1 text-[10px] text-slate-500">Select up to three pathways. Mind-map expansion only changes what you see; these checkboxes set the PDF contents. ({selectedRouteIds.length}/3 selected)</div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {activeRoutes.map((route) => {
            const checked = selectedRouteIds.includes(route.key);
            const limitReached = selectedRouteIds.length >= 3 && !checked;
            return <label key={route.key} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-semibold ${checked ? "border-indigo-300 bg-indigo-50 text-indigo-800" : "border-slate-200 bg-white text-slate-700"} ${limitReached ? "opacity-50" : ""}`}>
              <input type="checkbox" checked={checked} disabled={downloading || limitReached} onChange={() => { setSelectedRouteIds((current) => checked ? current.filter((id) => id !== route.key) : current.length < 3 ? [...current, route.key] : current); setPdfError(""); }} />{route.roadmap.title} · {route.program.title}
            </label>;
          })}
        </div>
      </>}
    </fieldset>}
    {activeRoadmap && <div className="shrink-0 border-t border-slate-200 bg-white p-2 sm:px-5 sm:py-2"><div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0 flex-1 text-xs text-slate-600 sm:text-sm"><b className="text-slate-900">Selected {practiceMode ? "practice plan" : "study field"}:</b> {activeRoadmap.title}<span className="hidden text-xs sm:block">{practiceMode ? "PDF includes your mini project, practice skills and four-week plan." : pdfScope === "category" ? `Complete category guide · all ${activePrograms.length} routes.` : programsForPdf.length ? `Combined guide · ${programsForPdf.map((route) => `${route.roadmap.title}: ${route.program.title}`).join(", ")}.` : "Select one to three routes, or switch to the complete category guide."}</span>{downloading && <span className="block text-[10px] font-semibold text-indigo-700 sm:mt-2 sm:text-xs" role="status">Preparing your guidebook…</span>}{!downloading && hasCurrentPdf && <span className="hidden text-xs font-semibold text-emerald-700 sm:block" role="status">Your guide book is ready and downloaded.</span>}{pdfError && <span className="block text-[10px] font-semibold text-rose-700 sm:text-xs" role="alert">{pdfError}</span>}</div><div className="flex shrink-0 flex-wrap items-center gap-1.5"><label className="sr-only" htmlFor="roadmap-pdf-language">PDF language</label><select id="roadmap-pdf-language" value={pdfLanguage} onChange={(event) => { setPdfLanguage(event.target.value as "en" | "hi" | "hinglish"); setPdfError(""); }} disabled={downloading} className="min-h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold text-slate-800"><option value="en">English</option><option value="hi">हिन्दी</option><option value="hinglish">Hinglish</option></select>{hasCurrentPdf && !downloading ? <><button type="button" onClick={downloadPreparedRoadmapPdf} className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-3 py-2 text-xs font-extrabold text-white shadow-lg shadow-emerald-200 transition hover:-translate-y-0.5 sm:px-5 sm:py-3 sm:text-sm">Download PDF ↓</button><button type="button" onClick={() => setPreviewOpen(true)} className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-50 sm:px-4 sm:py-3 sm:text-sm">Preview PDF</button></> : <button type="button" onClick={generateRoadmapPdf} disabled={downloading || (pdfScope === "selected" && programsForPdf.length === 0)} className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-2 text-xs font-extrabold text-white shadow-lg shadow-indigo-200 disabled:cursor-wait disabled:opacity-60 sm:px-5 sm:py-3 sm:text-sm">{downloading ? "Preparing PDF…" : "Generate & Download PDF"}</button>}</div></div></div>}
    </div>
    {previewOpen && activeRoadmap && hasCurrentPdf && previewUrl && typeof document !== "undefined" ? createPortal(<div className="fixed inset-0 z-[140] flex flex-col bg-slate-100" role="dialog" aria-modal="true" aria-label={`${activeRoadmap.title} PDF preview`}><header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-7"><button type="button" onClick={() => setPreviewOpen(false)} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"><span aria-hidden="true">←</span> Back</button><div className="min-w-0 text-center"><p className="truncate text-xs font-bold text-slate-500">{institution?.name || user.schoolName?.trim() || "Brainorax"} · {user.name}</p><h2 className="truncate text-sm font-black text-slate-900">{pdfChosenProgram?.title || activeRoadmap.title} · Career Guide</h2></div><button type="button" onClick={downloadPreparedRoadmapPdf} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Download</button></header><iframe src={`${previewUrl}#toolbar=1&navpanes=0`} title={`${activeRoadmap.title} career roadmap PDF preview`} className="min-h-0 w-full flex-1 border-0 bg-slate-200" /></div>, document.body) : null}
    <style jsx global>{`@keyframes mindmap-branch-in { from { stroke-dasharray: 1 200; opacity: .2; } to { stroke-dasharray: 200 0; opacity: 1; } } .mindmap-branch { animation: mindmap-branch-in .35s ease-out both; }`}</style>
  </section>;
}

type MindNode = { id: string; label: string; subtitle?: string; kind: "root" | "group" | "recommended" | "category" | "skill" | "subject" | "program" | "branch" | "detail" | "topic" | "career"; children?: MindNode[]; roadmap?: Roadmap; program?: ProgramChoice };
const NODE_WIDTH = 240;
const NODE_HEIGHT = 84;
const COLUMN_GAP = 345;
const ROW_GAP = 28;
const NODE_COLORS: Record<string, { node: string; icon: string; dot: string; edge: string }> = {
  root: { node: "border-indigo-300 bg-indigo-100", icon: "bg-indigo-600 text-white", dot: "bg-indigo-600", edge: "#818cf8" },
  group: { node: "border-sky-300 bg-sky-100", icon: "bg-sky-600 text-white", dot: "bg-sky-600", edge: "#38bdf8" },
  recommended: { node: "border-violet-300 bg-violet-100", icon: "bg-violet-600 text-white", dot: "bg-violet-600", edge: "#a78bfa" },
  category: { node: "border-emerald-300 bg-emerald-100", icon: "bg-emerald-600 text-white", dot: "bg-emerald-600", edge: "#34d399" },
  skill: { node: "border-amber-300 bg-amber-100", icon: "bg-amber-500 text-white", dot: "bg-amber-500", edge: "#fbbf24" },
  subject: { node: "border-cyan-300 bg-cyan-100", icon: "bg-cyan-600 text-white", dot: "bg-cyan-600", edge: "#22d3ee" },
  program: { node: "border-rose-300 bg-rose-100", icon: "bg-rose-500 text-white", dot: "bg-rose-500", edge: "#fb7185" },
  branch: { node: "border-teal-300 bg-teal-100", icon: "bg-teal-600 text-white", dot: "bg-teal-600", edge: "#2dd4bf" },
  detail: { node: "border-fuchsia-300 bg-fuchsia-100", icon: "bg-fuchsia-600 text-white", dot: "bg-fuchsia-600", edge: "#e879f9" },
  topic: { node: "border-lime-300 bg-lime-100", icon: "bg-lime-600 text-white", dot: "bg-lime-600", edge: "#a3e635" },
  career: { node: "border-orange-300 bg-orange-100", icon: "bg-orange-500 text-white", dot: "bg-orange-500", edge: "#fb923c" },
  default: { node: "border-slate-300 bg-slate-100", icon: "bg-slate-600 text-white", dot: "bg-slate-600", edge: "#94a3b8" },
};
const NODE_FILL: Record<string, string> = { root: "#e0e7ff", group: "#e0f2fe", recommended: "#ede9fe", category: "#d1fae5", skill: "#fef3c7", subject: "#cffafe", program: "#ffe4e6", branch: "#ccfbf1", detail: "#fae8ff", topic: "#ecfccb", career: "#ffedd5", default: "#f1f5f9" };
const NODE_BORDER: Record<string, string> = { root: "#a5b4fc", group: "#7dd3fc", recommended: "#c4b5fd", category: "#6ee7b7", skill: "#fcd34d", subject: "#67e8f9", program: "#fda4af", branch: "#5eead4", detail: "#f0abfc", topic: "#bef264", career: "#fdba74", default: "#cbd5e1" };
function layoutMindMap(root: MindNode, expanded: Set<string>) {
  const nodes: Array<{ node: MindNode; x: number; y: number }> = [];
  const edges: Array<{ from: { id: string; x: number; y: number }; to: { id: string; x: number; y: number }; color: string }> = [];
  const heightById = new Map<string, number>();
  const subtreeHeight = (node: MindNode): number => {
    const cached = heightById.get(node.id);
    if (cached !== undefined) return cached;
    const children = expanded.has(node.id) ? node.children || [] : [];
    const height = children.length ? children.reduce((sum, child) => sum + subtreeHeight(child), 0) + ROW_GAP * (children.length - 1) : NODE_HEIGHT;
    heightById.set(node.id, height);
    return height;
  };
  const place = (node: MindNode, depth: number, top: number, parent?: { id: string; x: number; y: number }) => {
    const height = subtreeHeight(node);
    const x = 36 + depth * COLUMN_GAP;
    const y = top + (height - NODE_HEIGHT) / 2;
    const point = { id: node.id, x, y };
    nodes.push({ node, x, y });
    if (parent) edges.push({ from: parent, to: point, color: (NODE_COLORS[node.kind] || NODE_COLORS.default).edge });
    const children = expanded.has(node.id) ? node.children || [] : [];
    let childTop = top;
    children.forEach((child) => { place(child, depth + 1, childTop, point); childTop += subtreeHeight(child) + ROW_GAP; });
    return height;
  };
  const height = place(root, 0, 28);
  const maxDepth = Math.max(0, ...nodes.map((node) => node.x / COLUMN_GAP));
  return { nodes, edges, width: 72 + maxDepth * COLUMN_GAP + NODE_WIDTH, height: Math.max(180, height + 56) };
}
