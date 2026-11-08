"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Assessment, CareerReport, GraduateProfile, User } from "@/lib/types";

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
};

const ROADMAPS: Roadmap[] = [
  { id: "engineering", title: "Engineering & technology", group: "Science / applied technology", keywords: ["engineering", "tech", "science", "computer", "mechanical", "civil", "data"], route: ["Current class", "Maths + science subject choices", "Diploma or degree route", "Choose a branch", "Build projects and practical skills", "Explore related entry roles"], why: "A route to explore if you enjoy investigating how things work, solving structured problems, or building systems. This is an exploration prompt, not a prediction.", subjects: ["Mathematics", "Physics", "Chemistry or board-approved alternatives", "Computer science / electronics where offered"], study: "Diploma and degree durations vary by qualification, institution and entry route. Confirm the exact duration and eligibility on the institution’s current prospectus.", skills: ["Maths foundations", "Problem solving", "Digital tools for the chosen branch", "Communication and teamwork"], project: "Choose one small build: a simple app, a bridge model, a sensor experiment, or a CAD design. Record what you tried and learned.", roles: ["Civil, mechanical, electrical or electronics roles", "Software / IT roles", "Network or systems roles after relevant study and hands-on networking practice"], checks: ["Check the school/board subject combinations available to you.", "Compare diploma and degree eligibility with current official institution pages.", "Ask a teacher or working professional what day-to-day work is actually like."] },
  { id: "health", title: "Health & life sciences", group: "Science / healthcare", keywords: ["medicine", "health", "life science", "biology", "doctor", "nursing"], route: ["Current class", "Biology and required science subjects", "Recognized course / qualification", "Clinical or lab practice", "Specialization and registration if required", "Explore care, lab or research roles"], why: "A route to explore if health, biology, careful observation, and supporting people or scientific work interest you.", subjects: ["Biology", "Chemistry", "Physics where required", "English and communication"], study: "Training length differs greatly across medicine, nursing, allied health, laboratory and life-science courses. Verify the current course, recognition, duration and licensing rules before applying.", skills: ["Scientific foundations", "Careful observation", "Ethical practice", "Clear communication"], project: "Explore a public-health topic using a trusted source; make a one-page explainer and discuss it with a science teacher.", roles: ["Doctor after MBBS, internship and required registration", "Registered nurse after a recognized nursing qualification", "Allied-health practitioner after the relevant qualification", "Laboratory or life-science assistant", "Public-health or research support"], checks: ["Confirm current board prerequisites and entrance requirements.", "Verify recognition and registration requirements with the relevant regulator.", "Compare course costs, practical placements and location options."] },
  { id: "commerce", title: "Commerce, finance & business", group: "Commerce / business", keywords: ["commerce", "finance", "account", "business", "economics", "ca"], route: ["Current class", "Commerce / suitable subject combination", "Degree or professional qualification", "Practice with real examples", "Choose finance, accounting or business focus", "Explore related roles"], why: "A route to explore if you like working with numbers, organizing information, understanding markets, or planning how organizations operate.", subjects: ["Accountancy", "Business studies", "Economics", "Mathematics / applied mathematics where useful or required"], study: "Degree and professional qualification timelines differ. Professional examinations may have staged requirements; check the current institute rules and your board’s subject options.", skills: ["Numeracy and spreadsheets", "Reading financial information", "Research and presentation", "Ethics and accuracy"], project: "Create a sample monthly budget or compare two public company annual reports using a simple table.", roles: ["Accounting and audit pathways", "Banking and financial services", "Business / market analysis", "Operations or entrepreneurship"], checks: ["Check subject prerequisites for each course.", "Compare professional qualification stages and current exam rules.", "Use current course and vacancy information; role requirements vary by employer."] },
  { id: "humanities", title: "Humanities, law & public service", group: "Arts / humanities", keywords: ["arts", "humanities", "law", "public", "policy", "journal", "social"], route: ["Current class", "Humanities / chosen subject combination", "Degree or professional route", "Build writing and research evidence", "Choose law, policy, media or social-science focus", "Explore related roles"], why: "A route to explore if you are curious about people, society, language, history, public issues, argument, or communication.", subjects: ["History", "Political science", "Economics", "Languages", "Psychology or legal studies where offered"], study: "Course duration and professional eligibility depend on the chosen route and institution. Law and public-service pathways have distinct admission and examination rules.", skills: ["Reading and writing", "Evidence-based reasoning", "Speaking and listening", "Research and civic awareness"], project: "Pick a local issue, compare two credible sources, and write a short evidence-based brief with questions for further research.", roles: ["Law-related roles after the required qualification", "Media and communications", "Research and public policy", "Education and social-sector work"], checks: ["Verify current course recognition, admission and professional rules.", "Check whether a role needs a separate examination or license.", "Talk to a practitioner about daily work and early-career routes."] },
  { id: "diploma", title: "Diploma & applied technical routes", group: "Applied / vocational", keywords: ["diploma", "applied", "technical", "vocational", "hands-on", "polytechnic"], route: ["Current class", "Compare board and vocational options", "Recognized diploma / certificate", "Workshop or field practice", "Optional lateral study route", "Explore technician and associate roles"], why: "A practical route to explore if you prefer learning by making, repairing, testing, or applying technical knowledge.", subjects: ["Maths and science foundations as required", "Trade / branch subjects", "Communication and workplace safety"], study: "Duration, entry class, recognition and progression options depend on the exact program. Confirm details with the issuing board or institution.", skills: ["Hands-on practice", "Safety and measurement", "Technical reading", "Troubleshooting"], project: "Build a safe, supervised sample relevant to the chosen trade and document the steps, tools and safety checks.", roles: ["Technician and field-support roles", "Workshop / production roles", "Service and maintenance", "Further technical study after checking eligibility"], checks: ["Verify the awarding body and qualification recognition.", "Ask about workshop hours, equipment, placement and total fees.", "Confirm whether the diploma supports later study or licensing."] },
  { id: "design", title: "Design, media & creative production", group: "Creative / digital", keywords: ["design", "creative", "art", "video", "media", "animation", "visual"], route: ["Current class", "Explore visual / media subjects", "Short course or relevant degree", "Create a small portfolio", "Choose a creative specialization", "Explore studio, freelance or in-house roles"], why: "A route to explore if you enjoy visual storytelling, making things, editing, or communicating ideas through media.", subjects: ["Art / design / media subjects where available", "Language and communication", "Digital tools and basic business skills"], study: "There are multiple entry routes, including formal programs and portfolio-led learning. Course length and hiring expectations vary; review current local opportunities.", skills: ["Visual communication", "Editing and design tools", "Feedback and revision", "Copyright and accessibility basics"], project: "Make a short, captioned video or a three-piece design portfolio around one topic; include a note explaining your choices.", roles: ["Video editor", "Graphic / visual designer", "Motion or animation assistant", "Content production roles"], checks: ["Review real entry-level job descriptions in your location.", "Check software, device and course costs before committing.", "Use original or properly licensed media in your portfolio."] },
  { id: "digital-marketing", title: "Digital marketing & social media", group: "Creative / business / digital", keywords: ["digital marketing", "marketing", "social media", "smm", "content", "communication"], route: ["Current class", "Learn communication and basic numeracy", "Short course or degree as useful", "Run a small ethical practice campaign", "Build evidence and analytics skills", "Explore entry roles"], why: "A route to explore if you like communication, audience research, creative testing, and using evidence to improve a campaign.", subjects: ["Language / communication", "Business or economics where available", "Maths / data foundations", "Digital media"], study: "Some roles are portfolio-led while others prefer a degree or specialized experience. Course length and employer requirements vary; compare current vacancies.", skills: ["Writing and content planning", "Audience research", "Analytics and measurement", "Privacy, consent and ad ethics"], project: "Plan a small awareness campaign for a school club: define audience, create two sample posts, and measure reach without collecting unnecessary personal data.", roles: ["Social-media assistant", "Content / SEO assistant", "Digital marketing executive", "Campaign analytics support"], checks: ["Compare current local job descriptions, not only course advertisements.", "Check whether a course teaches practical work and measurement.", "Never promise reach, income or job placement from a certificate alone."] },
  { id: "agri-environment", title: "Agriculture, food & environment", group: "Science / environment", keywords: ["agriculture", "environment", "food", "natural", "field", "biology"], route: ["Current class", "Explore science / geography subject options", "Relevant degree, diploma or field route", "Lab / farm / field exposure", "Choose a specialization", "Explore related roles"], why: "A route to explore if living systems, food, land, climate, fieldwork, or sustainable resource use interest you.", subjects: ["Biology", "Chemistry", "Geography", "Maths or data foundations depending on course"], study: "Programs range across agriculture, food science, ecology and environmental work. Verify prerequisites, field components and recognition with the current institution prospectus.", skills: ["Observation and record keeping", "Basic data handling", "Field and lab safety", "Scientific communication"], project: "Track a supervised plant-growth or local-waste observation for several weeks and present the method and limitations.", roles: ["Agriculture and food-sector roles", "Environmental field or lab support", "Research and extension pathways", "Sustainability operations"], checks: ["Check course prerequisites and practical/field requirements.", "Ask about placements, equipment and field safety.", "Review current local employers and role requirements."] },
  { id: "education-psychology", title: "Education, psychology & people support", group: "People / social science", keywords: ["psychology", "education", "teaching", "people", "social", "support"], route: ["Current class", "Explore social-science subject choices", "Relevant degree / recognized training", "Supervised practice where required", "Choose a focus", "Explore education or support roles"], why: "A route to explore if you enjoy learning how people learn, explaining ideas, listening, or supporting groups.", subjects: ["Psychology where available", "Education / social science", "Language and communication", "Statistics foundations for research"], study: "Professional titles and practice requirements vary. Verify recognized qualifications, supervision and licensing rules before offering services.", skills: ["Listening and explanation", "Research literacy", "Boundaries and ethics", "Inclusive communication"], project: "Create a short lesson or study aid, ask a small group for feedback, and revise it based on what learners found clear.", roles: ["Education and tutoring pathways", "Learning-design support", "Research assistance", "Qualified counselling or psychology pathways after required training"], checks: ["Verify professional qualification and registration rules.", "Distinguish general support roles from regulated clinical practice.", "Ask institutions about supervised practice and progression."] },
  { id: "entrepreneurship", title: "Entrepreneurship & small business", group: "Business / applied", keywords: ["entrepreneur", "business", "enterprising", "marketing", "finance"], route: ["Current class", "Explore a problem area", "Learn business and communication basics", "Test a small idea safely", "Track costs and feedback", "Explore study, work or venture options"], why: "A route to explore if you enjoy noticing needs, organizing people or resources, and testing practical ideas.", subjects: ["Business studies / economics", "Maths and data basics", "Language and communication", "Digital tools"], study: "There is no single required degree for entrepreneurship. Formal study can help, but outcomes depend on the problem, execution, resources and context.", skills: ["Customer research", "Basic budgeting", "Clear communication", "Responsible experimentation"], project: "Interview a few willing people about one everyday problem, then make a low-cost prototype and record what you learned.", roles: ["Small-business operations", "Sales or customer success", "Product / project support", "Self-employment after careful planning"], checks: ["Do not invest money you cannot afford to lose.", "Check local rules, safety and permissions for any pilot.", "Separate practice projects from claims of guaranteed income."] },
];

const GRADUATE_ROADMAPS: Roadmap[] = [
  { id: "grad-digital-tech", title: "Digital technology & software", group: "Technology / digital", keywords: ["digital", "technical", "software", "technology", "systems", "data"], route: ["Review existing skills", "Select a target role", "Map skills from current job postings", "Build a work sample", "Get feedback and revise", "Apply and track learning"], why: "Explore this direction if you enjoy building, supporting, or improving digital products and systems.", subjects: ["Programming or no-code foundations as relevant", "Systems and security basics", "Data literacy", "Documentation"], study: "A degree is required for some roles; others value demonstrable experience and focused training. Verify requirements in current postings.", skills: ["Role-specific technical foundations", "Troubleshooting", "Work samples", "Technical communication"], project: "Build or document a small tool that solves a low-risk problem; explain the choices and limitations.", roles: ["Junior software / QA", "IT support and systems", "Web or app production", "Entry data roles after preparation"], checks: ["Compare five current job descriptions in your target location.", "Separate required skills from preferred credentials.", "Check pay by role, location and experience; record source and date."] },
  { id: "grad-data-finance", title: "Data, finance & analysis", group: "Analysis / business", keywords: ["data", "analysis", "finance", "numerical", "research", "evidence"], route: ["Review transferable evidence", "Choose an analyst role", "Refresh spreadsheet and data skills", "Create a small case", "Get practitioner feedback", "Apply to suitable roles"], why: "Explore this direction if you like interpreting information and explaining what it may mean for a decision.", subjects: ["Statistics foundations", "Spreadsheets and visualization", "Relevant business / finance concepts", "Writing and presentation"], study: "Course expectations vary. Check whether a credential is required, preferred, or replaceable with evidence.", skills: ["Data cleaning", "Spreadsheet / SQL basics where relevant", "Reasoning about uncertainty", "Reporting"], project: "Use a public dataset to make a chart, explain its method and limitations, and write three cautious findings.", roles: ["Business or operations analyst", "Finance reporting support", "Research assistant", "Data analyst after preparation"], checks: ["Check current role requirements and tools.", "Use public or permissioned data.", "Show pay ranges with location, experience and source date."] },
  { id: "grad-marketing", title: "Marketing, content & communications", group: "Creative / business", keywords: ["marketing", "communication", "content", "audience", "creative", "social"], route: ["Choose a role focus", "Study audience and channel basics", "Make a sample campaign", "Measure responsibly", "Build a portfolio", "Seek feedback and apply"], why: "Explore this direction if you like writing, audience needs, creative work, or communicating a product or cause.", subjects: ["Writing and editing", "Audience research", "Digital channels", "Basic analytics"], study: "Some employers prefer a degree; others emphasize portfolio and practical evidence. Compare current job descriptions.", skills: ["Writing", "Content planning", "Measurement", "Copyright and privacy"], project: "Create a small campaign brief with an audience, goal, two sample posts and a success measure.", roles: ["Content / social assistant", "Marketing executive", "SEO or campaign support", "Communications coordinator"], checks: ["Review entry-level roles in your location.", "Use original or licensed assets.", "Avoid guaranteed salary or placement claims."] },
  { id: "grad-people", title: "Education, people & learning", group: "People / education", keywords: ["people", "learning", "education", "support", "teaching", "social"], route: ["Choose a learner / support context", "Check qualification rules", "Build communication evidence", "Gain supervised practice if needed", "Choose a focus", "Plan credential or applications"], why: "Explore this direction if you enjoy helping people learn, communicate, or navigate structured support.", subjects: ["Learning and development", "Communication", "Relevant subject knowledge", "Ethics and safeguarding"], study: "Regulated roles have specific requirements. Verify recognized qualifications and registration rules for the exact role.", skills: ["Facilitation", "Listening", "Accessible materials", "Professional boundaries"], project: "Design a short learning aid, collect feedback from willing learners, and revise it.", roles: ["Training / learning support", "Education program assistant", "Instructional content support", "Regulated roles after required training"], checks: ["Confirm whether the role is regulated.", "Verify qualification recognition and safeguarding expectations.", "Ask practitioners about daily work and progression."] },
  { id: "grad-operations", title: "Operations, projects & service", group: "Operations / coordination", keywords: ["planning", "organized", "ownership", "project", "operations", "team"], route: ["Map past coordination examples", "Select an industry", "Learn tools and workflows", "Document an improvement", "Build stakeholder communication", "Apply and refine"], why: "Explore this direction if you like organizing work, coordinating people, or improving a process or service.", subjects: ["Process mapping", "Project planning", "Spreadsheet / documentation tools", "Communication"], study: "Requirements differ by industry; verify current postings for required tools, experience or credentials.", skills: ["Planning", "Process documentation", "Prioritization", "Stakeholder updates"], project: "Map a familiar process, identify one bottleneck, and propose a small measurable improvement.", roles: ["Project coordinator", "Operations associate", "Customer success operations", "Program support"], checks: ["Use concrete examples from past work.", "Check industry-specific compliance requirements.", "Compare role scope and compensation by location and experience."] },
  { id: "grad-creative", title: "Creative production & design", group: "Creative / digital", keywords: ["creative", "design", "visual", "media", "video", "portfolio"], route: ["Choose a specialization", "Identify audience and format", "Create focused samples", "Collect feedback", "Document tools and process", "Apply or pitch"], why: "Explore this direction if you enjoy making visual, written, or multimedia work and improving it through feedback.", subjects: ["Design fundamentals", "Editing / production tools", "Accessibility", "Copyright"], study: "Portfolio expectations vary by role. Compare current local jobs and course outcomes before paying for training.", skills: ["Craft and iteration", "Tool fluency", "Brief interpretation", "Portfolio storytelling"], project: "Create an original piece for a clear brief and document your process, feedback and revision.", roles: ["Junior designer or editor", "Content producer", "Production assistant", "Motion / visual support"], checks: ["Use original or licensed portfolio assets.", "Check hardware and software costs.", "Review role-specific portfolios and job postings."] },
  { id: "grad-cybersecurity", title: "Cybersecurity & network support", group: "Technology / security", keywords: ["security", "network", "systems", "technical", "risk"], route: ["Choose a target support or security role", "Review its required foundations", "Practice networking and safe lab basics", "Document a small defensive project", "Get feedback and close skill gaps", "Apply to suitable entry roles"], why: "Explore this route if you enjoy troubleshooting, careful systems thinking and protecting digital services.", subjects: ["Networking foundations", "Operating system basics", "Security and privacy principles", "Clear technical writing"], study: "Training and certification preferences vary by employer. Check current entry-level vacancies before selecting a paid credential.", skills: ["Networking", "Documentation", "Safe troubleshooting", "Ethical handling of systems"], project: "Create a home lab diagram or security checklist using only systems you own or have permission to test.", roles: ["IT support", "Network support", "Security operations trainee", "Systems administration assistant"], checks: ["Never test systems without clear permission.", "Compare required and optional certifications in local listings.", "Verify course providers and total fees."] },
  { id: "grad-sales", title: "Sales & customer success", group: "Business / customer-facing", keywords: ["sales", "customer", "communication", "service", "relationship"], route: ["Choose an industry and role type", "Study customer needs and product context", "Practice clear discovery questions", "Build an ethical sample conversation", "Track feedback and learning", "Apply and review role fit"], why: "Explore this direction if you like listening, explaining options and helping people solve a problem.", subjects: ["Communication", "Product and market research", "Basic data and spreadsheets", "Customer privacy and ethics"], study: "Some roles are entry-level while others expect product knowledge or experience. Check the actual work and compensation structure in current postings.", skills: ["Listening", "Clear explanation", "Follow-through", "Responsible use of customer information"], project: "Write a short customer FAQ for a familiar product and ask someone to review its clarity.", roles: ["Sales development", "Customer support", "Customer success associate", "Account coordination"], checks: ["Review base pay, incentives and targets carefully.", "Avoid roles that require misleading claims or upfront fees.", "Ask about training, support and working conditions."] },
  { id: "grad-hr", title: "Human resources & talent", group: "People / operations", keywords: ["people", "human resources", "hr", "talent", "recruitment", "communication"], route: ["Explore HR role types", "Learn basic workplace and hiring processes", "Practice fair, structured communication", "Create a sample onboarding resource", "Review privacy and employment rules", "Seek supervised entry experience"], why: "Explore this direction if you are interested in helping teams work well and making people processes clearer and fairer.", subjects: ["Communication", "Workplace basics", "Record keeping", "Inclusion and confidentiality"], study: "Requirements vary by employer and country. Verify local employment law and qualification expectations for the role.", skills: ["Organized records", "Confidentiality", "Fair communication", "Coordination"], project: "Draft a simple first-week onboarding checklist and ask a mentor to review it for clarity and inclusion.", roles: ["Recruitment coordinator", "HR assistant", "Learning support", "People operations associate"], checks: ["Protect personal and confidential information.", "Check local employment-law requirements.", "Ask about role scope and supervision."] },
  { id: "grad-healthcare", title: "Healthcare & community services", group: "Health / public service", keywords: ["health", "care", "community", "service", "support", "wellbeing"], route: ["Choose a specific service role to research", "Verify recognized qualifications and registration", "Understand practical and safety requirements", "Speak with a qualified practitioner", "Plan relevant study or supervised experience", "Review fit and next steps"], why: "Explore this direction if you value wellbeing, service and careful work with people or health systems.", subjects: ["Role-specific foundations", "Communication", "Safety and ethics", "Relevant science or community knowledge"], study: "Many clinical roles are regulated and need recognized study or registration. Confirm requirements with official regulators and institutions.", skills: ["Careful communication", "Teamwork", "Record accuracy", "Professional boundaries"], project: "Research one role using official sources and prepare questions for a qualified practitioner; do not provide health advice yourself.", roles: ["Community health support", "Healthcare administration", "Allied health routes after qualification", "Clinical roles after required training"], checks: ["Confirm registration and recognition requirements.", "Verify placement, safety and course costs.", "Distinguish support roles from regulated clinical practice."] },
];

function getRecommendations(report: CareerReport) {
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

type ProgramChoice = { id: string; title: string; duration: string; study: string[]; roles: string[] };

function durationSummary(duration: string) {
  if (/mbbs: 4\.5 years of academic study plus 1 year/i.test(duration)) return "4.5y academics + 1y internship";
  if (/integrated law is commonly 5 years after class 12; a 3-year ll\.b\./i.test(duration)) return "5y integrated law · 3y LL.B. after bachelor's";
  if (/diploma is often 3 years after class 10;\s*be\/btech is commonly 4 years after class 12/i.test(duration)) return "Approx. 3y diploma · 4y BE/BTech";
  if (/diploma is often 3 years after class 10/i.test(duration)) return "Approx. 3y diploma · degree route varies";
  if (/often 3 years after class 10/i.test(duration)) return "About 3 years · entry route varies";
  if (/undergraduate routes are often 3–4 years|a bachelor's route is commonly 3–4 years|degree routes are commonly 3–4 years|bachelor's routes are commonly 3–4 years/i.test(duration)) return "Usually 3–4 years · verify course";
  if (/no single course duration/i.test(duration) || /there is no single required degree/i.test(duration)) return "No fixed duration · depends on route";
  if (/short practice projects|portfolio project|practice can begin|build practical samples|skill-building can start/i.test(duration)) return "Flexible route · course length varies";
  return "Duration varies · check official course details";
}

function salaryEstimate(roadmapId: string, role: string) {
  const text = role.toLowerCase();
  if (roadmapId.startsWith("grad-")) {
    const estimates: Record<string, string> = {
      "grad-digital-tech": "₹3–8 lakh/year",
      "grad-data-finance": "₹3–8 lakh/year",
      "grad-marketing": "₹2–4.5 lakh/year",
      "grad-people": "₹2.4–5.5 lakh/year",
      "grad-operations": "₹2.5–6 lakh/year",
      "grad-creative": "₹2–4.5 lakh/year",
      "grad-cybersecurity": "₹3–8 lakh/year",
      "grad-sales": "₹2.5–6 lakh/year + possible incentives",
      "grad-hr": "₹2.4–5.5 lakh/year",
      "grad-healthcare": "₹2–5.5 lakh/year for support roles; clinical posts vary",
    };
    return `Approx. 2026: ${estimates[roadmapId] || "₹2.4–6 lakh/year"}`;
  }
  if (roadmapId === "engineering") {
    if (/software|it|developer|computer/.test(text)) return "Approx. 2026: ₹3–8 lakh/year";
    if (/network|system/.test(text)) return "Approx. 2026: ₹2.8–6.5 lakh/year";
    return "Approx. 2026: ₹2.4–5.5 lakh/year";
  }
  if (roadmapId === "health") {
    if (/doctor|mbbs/.test(text)) return "Approx. 2026: ₹5–9 lakh/year";
    if (/nurse/.test(text)) return "Approx. 2026: ₹1.8–4.5 lakh/year";
    return "Approx. 2026: ₹2–5 lakh/year";
  }
  const estimates: Record<string, string> = {
    commerce: "₹2.4–6 lakh/year",
    humanities: /law|legal/.test(text) ? "₹2.5–8 lakh/year; qualification and employer matter" : /public|administration|policy/.test(text) ? "₹3–8 lakh/year equivalent; post and pay grade vary" : "₹2.4–6 lakh/year",
    diploma: "₹1.8–4.8 lakh/year",
    design: "₹2–4.5 lakh/year",
    "digital-marketing": "₹2–4.5 lakh/year",
    "agri-environment": "₹1.5–3.7 lakh/year",
    "education-psychology": /counsell|psycholog/.test(text) ? "Varies by recognized qualification; regulated practice requires further training" : "₹2.4–5.5 lakh/year",
    entrepreneurship: /self-employment|entrepreneur/.test(text) ? "No fixed salary; business income is not guaranteed" : "₹2.4–6 lakh/year for salaried entry roles",
  };
  return `Approx. 2026: ${estimates[roadmapId] || "₹2.4–6 lakh/year"}`;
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
  health: ["MBBS and regulated medical routes", "Nursing", "Pharmacy", "Allied health", "Life science and laboratory"].map((title, index) => ({ id: `health-${index}`, title, duration: ["MBBS: 4.5 years of academic study plus 1 year compulsory rotating internship in India; admission and practice rules apply.", "Duration depends on the recognized nursing qualification and current INC rules.", "Duration and registration requirements depend on the specific pharmacy qualification.", "Course duration differs across allied-health qualifications.", "Bachelor and diploma routes vary by institution."][index], study: ["Biology and relevant science foundations", "Clinical, lab or community practice as applicable", "Ethics, safety and communication", "Course-specific subjects from the official syllabus"], roles: [["Doctor / medical officer after internship and registration", "Clinical rotations and patient care", "Entrance exam and regulated practice route"], ["Registered staff nurse", "Community or hospital nursing", "Patient safety and clinical documentation"], ["Pharmacy assistant or trainee", "Pharmacist where registration requirements are met", "Dispensing safety and medicine information"], ["Allied-health technician / technologist", "Clinical or diagnostic support within qualification scope", "Supervised practical placement"], ["Laboratory or research assistant", "Life-science technician", "Sample handling and lab safety"]][index] })),
  commerce: ["Accounting and audit", "Finance and banking", "Economics and analytics", "Business management", "Company / professional studies"].map((title, index) => ({ id: `business-${index}`, title, duration: "Common undergraduate routes are often 3–4 years; professional qualifications have separate stages. Verify the current institute rules.", study: [["Accountancy", "Tax and audit basics", "Business law", "Financial reporting"], ["Finance", "Banking", "Risk basics", "Spreadsheets and analysis"], ["Micro and macro economics", "Statistics", "Research methods", "Data interpretation"], ["Marketing", "Operations", "People management", "Business communication"], ["Business law", "Governance", "Professional papers", "Practical training where required"]][index], roles: [["Accounts assistant", "Audit trainee", "Tax support"], ["Banking operations", "Financial services support", "Credit operations"], ["Research assistant", "Business analyst trainee", "Policy support"], ["Operations associate", "Sales or marketing support", "Project coordination"], ["Roles depend on the relevant professional qualification and experience"]][index] })),
  humanities: ["Law", "Psychology and social science", "Media and communication", "Public service", "Languages and education"].map((title, index) => ({ id: `humanities-${index}`, title, duration: ["Integrated law is commonly 5 years after Class 12; a 3-year LL.B. route may follow a bachelor's degree. Check current BCI and university rules.", "A bachelor's route is commonly 3–4 years; regulated psychology practice needs further recognized study and eligibility checks.", "Degree routes are commonly 3–4 years; diploma and portfolio routes vary by provider.", "There is no single required degree for every public-service role; many exams require a bachelor's degree. Check the specific current notice.", "Bachelor's routes are commonly 3–4 years; teaching roles may require an additional recognized qualification."][index], study: [["Legal studies", "Constitution and procedure", "Research and writing", "Practical training as required"], ["Psychology foundations", "Research methods", "Statistics", "Supervised practice for regulated roles"], ["Writing and editing", "Media literacy", "Audience research", "Digital production"], ["Political science", "Public policy", "Economics or sociology", "Relevant examinations if applicable"], ["Subject knowledge", "Communication", "Pedagogy where offered", "Recognized teacher qualification if required"]][index], roles: [["Legal support; lawyer only after required qualification and registration"], ["Research or education support; regulated practice requires further training"], ["Content and communications roles"], ["Public administration or policy pathways"], ["Education or language-related roles after required qualifications"]][index] })),
  design: ["Video editing", "Graphic design", "Animation and motion", "UI / digital design", "Photography and production"].map((title, index) => ({ id: `creative-${index}`, title, duration: "Skill-building can start with short practice projects; formal course lengths vary. Build a portfolio and compare actual job requirements.", study: [["Editing workflow", "Story and pacing", "Audio and captions", "Export formats"], ["Layout and typography", "Color", "Design software", "Accessibility"], ["Storyboarding", "Animation principles", "Motion tools", "Rendering basics"], ["User research", "Wireframes and prototypes", "Interface patterns", "Usability testing"], ["Lighting and composition", "Editing", "Copyright and consent", "Client workflow"]][index], roles: [["Video editor", "Content editor", "Post-production assistant"], ["Graphic designer", "Visual content assistant"], ["Motion designer", "Animation assistant"], ["UI designer", "Product design assistant"], ["Photographer", "Production assistant"]][index] })),
  "digital-marketing": ["Social media planning", "Content writing", "Search and SEO basics", "Campaign analytics", "Digital advertising"].map((title, index) => ({ id: `marketing-${index}`, title, duration: "Learn through guided practice and small projects; certificates are optional and do not guarantee employment.", study: [["Audience and goals", "Editorial calendar", "Accessible posts", "Consent and moderation"], ["Clear writing", "Research and fact checking", "Editing", "Brand voice"], ["Search intent", "On-page basics", "Content structure", "Ethical measurement"], ["Metrics and data quality", "Spreadsheets", "Simple dashboards", "Limitations and privacy"], ["Campaign objectives", "Creative testing", "Budget basics", "Ad policy and consent"]][index], roles: [["Social media assistant", "Community assistant"], ["Content writer", "Copy assistant"], ["SEO assistant", "Content operations"], ["Marketing analytics assistant"], ["Campaign assistant"]][index] })),
  "grad-marketing": ["Content strategy", "Social media & community", "SEO and search content", "Marketing analytics", "Campaign coordination"].map((title, index) => ({ id: `grad-marketing-${index}`, title, duration: "Practice can begin with a portfolio project; formal course length and employer requirements vary.", study: [["Audience research", "Editorial planning", "Content quality", "Copyright"], ["Channel planning", "Community guidelines", "Accessible content", "Measurement"], ["Search intent", "Content structure", "Technical basics", "Ethical SEO"], ["Campaign metrics", "Data quality", "Spreadsheets", "Reporting limits"], ["Briefs and timelines", "Creative testing", "Budget tracking", "Stakeholder updates"]][index], roles: [["Content strategist assistant", "Editorial coordinator"], ["Community manager assistant", "Social media executive"], ["SEO content specialist", "Search content assistant"], ["Marketing analyst assistant", "Campaign reporting"], ["Campaign coordinator", "Marketing operations"]][index] })),
  "grad-creative": ["Video editing", "Graphic design", "Motion and animation", "UI / digital design", "Photography and production"].map((title, index) => ({ id: `grad-creative-${index}`, title, duration: "Build practical samples; course duration varies by provider and specialization.", study: [["Editing workflow", "Story and pacing", "Audio and captions", "Export formats"], ["Layout and typography", "Color", "Design tools", "Accessibility"], ["Storyboarding", "Animation principles", "Motion tools", "Rendering"], ["User research", "Wireframes and prototypes", "Interface patterns", "Usability checks"], ["Lighting and composition", "Editing", "Copyright and consent", "Production planning"]][index], roles: [["Video editor", "Post-production assistant"], ["Graphic designer", "Visual content designer"], ["Motion designer", "Animation assistant"], ["UI designer", "Product design assistant"], ["Photographer", "Production assistant"]][index] })),
};

function getProgramChoices(roadmap: Roadmap, graduate: boolean): ProgramChoice[] {
  if (graduate && !PROGRAMS[roadmap.id]) return [
    { id: "role-research", title: "Compare entry-level role routes", duration: "There is no single course duration; check the requirements for each role and any regulated credential.", study: ["Role-specific foundations", "Shortlisted job-posting requirements", "Practical work samples", "Interview and workplace communication"], roles: roadmap.roles },
    ...[...roadmap.roles.slice(0, 4), "Build a role-specific practical work sample"].map((role, index) => ({ id: `role-${index}`, title: role, duration: "Role requirements vary by employer, location and prior experience; check current vacancies.", study: roadmap.skills.slice(0, 4), roles: [role] })),
  ];
  return PROGRAMS[roadmap.id] || [...roadmap.roles.slice(0, 4), "Build a role-specific practical project"].map((role, index) => ({ id: `route-${index}`, title: role, duration: roadmap.study, study: roadmap.subjects, roles: [role] }));
}

export function CareerRoadmapExplorer({ user, assessment, report, institution, graduateProfile }: {
  user: User;
  assessment: Assessment;
  report: CareerReport;
  institution: { name: string; logoUrl: string | null } | null;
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
  const otherCategoryPaths = roadmaps.filter((path) => !recommendedIds.includes(path.id) && !skillIds.includes(path.id)).slice(0, 5);
  const skillPaths = roadmaps.filter((path) => skillIds.includes(path.id));
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<ProgramChoice | null>(null);
  const [downloading, setDownloading] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mobileViewInitialized = useRef(false);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number; pointerId: number } | null>(null);
  const [pan, setPan] = useState({ x: 24, y: 24 });
  const [zoom, setZoom] = useState(1);
  const junior = assessment.track === "junior";

  const mindMap = useMemo(() => {
    const makeCategory = (roadmap: Roadmap, group: string): MindNode => {
      const programs = getProgramChoices(roadmap, isGraduate).slice(0, 5);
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
          { id: `${idPrefix}:career:${program.id}`, label: "Possible first posts & salary", kind: "branch", roadmap, program, children: program.roles.map((role, index) => ({ id: `${idPrefix}:career-role:${program.id}:${index}`, label: role, subtitle: salaryEstimate(roadmap.id, role), kind: "career" as const, roadmap, program })) },
        ],
      });
      const subjectNodes = roadmap.subjects.slice(0, 5).map((subject, index): MindNode => {
        const humanitiesProgramOrder = [3, 3, 3, 4, 1];
        const relatedProgramIndex = roadmap.id === "humanities" ? humanitiesProgramOrder[index] : index % Math.max(1, programs.length);
        const relatedProgram = programs[relatedProgramIndex] || programs[0];
        const relatedPrograms = roadmap.id === "humanities" && index === 4 ? [programs[1], programs[0]].filter((program): program is ProgramChoice => Boolean(program)) : relatedProgram ? [relatedProgram] : [];
        const topics = relatedProgram?.study || roadmap.skills;
        const roles = relatedProgram?.roles || roadmap.roles;
        return {
          id: `subject:${roadmap.id}:${index}`,
          label: subject,
          subtitle: "Open for course length, jobs & salary",
          kind: "subject",
          roadmap,
          children: [
            ...topics.slice(0, 4).map((topic, topicIndex) => ({ id: `topic:${roadmap.id}:${index}:${topicIndex}`, label: topic, kind: "topic" as const, roadmap })),
            ...roles.slice(0, 2).map((role, roleIndex) => ({ id: `subject-role:${roadmap.id}:${index}:${roleIndex}`, label: `Possible post: ${role}`, subtitle: salaryEstimate(roadmap.id, role), kind: "career" as const, roadmap })),
            ...(relatedPrograms.length ? [{ id: `subject-course-route:${roadmap.id}:${index}`, label: `Course routes & duration (${relatedPrograms.length})`, kind: "branch" as const, roadmap, children: relatedPrograms.map((program) => makeProgramNode(program, `subject:${roadmap.id}:${index}`)) }] : []),
          ],
        };
      });
      const courseChildren = programs.map((program) => makeProgramNode(program, `category:${roadmap.id}`));
      return {
        id: `category:${roadmap.id}`,
        label: roadmap.title,
        kind: group === "suggested" ? "recommended" : group === "skill" ? "skill" : "category",
        roadmap,
        children: [
          ...subjectNodes,
          { id: `courses:${roadmap.id}`, label: `Courses & diploma choices (${courseChildren.length})`, kind: "branch", roadmap, children: courseChildren },
          { id: `careers:${roadmap.id}`, label: `Possible posts & salary (${roadmap.roles.length})`, kind: "branch", roadmap, children: roadmap.roles.map((role, index) => ({ id: `career-overview:${roadmap.id}:${index}`, label: role, subtitle: salaryEstimate(roadmap.id, role), kind: "career" as const, roadmap })) },
        ],
      };
    };
    return {
      id: "root",
      label: "Brainorax career mind map",
      kind: "root" as const,
      children: [
        { id: "group:suggested", label: "Your 3 assessment suggestions", kind: "group" as const, children: recommendedIds.map((id) => makeCategory(roadmaps.find((path) => path.id === id)!, "suggested")) },
        { id: "group:other", label: "Explore 5 other career fields", kind: "group" as const, children: otherCategoryPaths.map((path) => makeCategory(path, "other")) },
        { id: "group:skills", label: "Build 2 practical skills", kind: "group" as const, children: skillPaths.map((path) => makeCategory(path, "skill")) },
      ],
    } satisfies MindNode;
  }, [isGraduate, otherCategoryPaths, recommendedIds, roadmaps, skillPaths]);
  const layout = useMemo(() => layoutMindMap(mindMap, new Set(expandedIds)), [mindMap, expandedIds]);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || window.innerWidth > 640) return;

    const focusId = expandedIds.at(-1) || "root";
    const focused = layout.nodes.find(({ node }) => node.id === focusId);
    if (!focused) return;

    const isExpanded = expandedIds.includes(focusId);
    const focusX = isExpanded ? focused.x + NODE_WIDTH + COLUMN_GAP / 2 : focused.x + NODE_WIDTH / 2;
    const focusY = focused.y + NODE_HEIGHT / 2;
    const mobileZoom = mobileViewInitialized.current ? zoom : 0.72;
    mobileViewInitialized.current = true;
    setZoom(mobileZoom);
    setPan({
      x: viewport.clientWidth / 2 - focusX * mobileZoom,
      y: viewport.clientHeight / 2 - focusY * mobileZoom,
    });
  }, [expandedIds, layout, zoom]);
  const activeRoadmap = selectedRoadmap;
  const activeProgram = selectedProgram;

  function toggleNode(node: MindNode) {
    if (node.children?.length) setExpandedIds((current) => current.includes(node.id) ? current.filter((id) => id !== node.id) : [...current, node.id]);
    if (node.roadmap) {
      setSelectedRoadmap(node.roadmap);
      setSelectedProgram(node.program || null);
    } else if (node.kind === "group") {
      setSelectedRoadmap(null);
      setSelectedProgram(null);
    }
  }

  const downloadRoadmap = async () => {
    if (!activeRoadmap || !activeProgram) return;
    const node = document.querySelector<HTMLElement>("[data-career-roadmap-pdf]");
    if (!node) return;
    const pdfHost = node.parentElement;
    const originalHostStyle = pdfHost?.getAttribute("style") ?? null;
    setDownloading(true);
    try {
      if (pdfHost) {
        pdfHost.style.left = "0px";
        pdfHost.style.top = "0px";
        pdfHost.style.zIndex = "9999";
      }
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas-pro"), import("jspdf")]);
      const canvas = await html2canvas(node, { scale: 1.8, backgroundColor: "#ffffff", logging: false, windowWidth: Math.max(850, node.scrollWidth) });
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imageHeight = canvas.height * pageWidth / canvas.width;
      const image = canvas.toDataURL("image/jpeg", 0.9);
      for (let offset = 0, page = 0; offset < imageHeight - 0.5; offset += pageHeight, page++) {
        if (page) pdf.addPage();
        pdf.addImage(image, "JPEG", 0, -offset, pageWidth, imageHeight);
      }
      pdf.save(`Brainorax_Roadmap_${activeRoadmap.id}_${activeProgram.id}_${user.name.trim().replace(/[^a-z0-9]+/gi, "_")}.pdf`);
      canvas.width = 0;
      canvas.height = 0;
    } catch (error) {
      console.error("Career roadmap PDF generation failed:", error);
      window.print();
    } finally {
      if (pdfHost) {
        if (originalHostStyle === null) pdfHost.removeAttribute("style");
        else pdfHost.setAttribute("style", originalHostStyle);
      }
      setDownloading(false);
    }
  };

  const expandedSet = new Set(expandedIds);
  return <section className="no-print overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-sm">
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 bg-white p-5 sm:p-7">
      <div><p className="text-xs font-black uppercase tracking-[.18em] text-indigo-700">Personal career mind map</p><h2 className="mt-1 text-2xl font-black">Explore your career branches</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Open a subject to see related courses, approximate duration, possible first posts and 2026 salary estimates. This pattern applies to Class 9–10, Class 11–12 and graduate pathways.</p></div>
      <div className="flex items-center gap-2" aria-label="Mind map zoom controls"><button type="button" onClick={() => setZoom((value) => Math.max(.55, +(value - .15).toFixed(2)))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold" aria-label="Zoom out">−</button><span className="min-w-12 text-center text-xs font-bold text-slate-600">{Math.round(zoom * 100)}%</span><button type="button" onClick={() => setZoom((value) => Math.min(1.6, +(value + .15).toFixed(2)))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold" aria-label="Zoom in">+</button><button type="button" onClick={() => { setZoom(1); setPan({ x: 24, y: 24 }); }} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold">Reset</button></div>
    </header>
    <p className="px-5 pt-3 text-xs leading-5 text-slate-500 sm:px-7">Drag the canvas to pan · use + / − to zoom · click a node’s arrow to expand or collapse. Salary is an approximate India starting range in lakh per year for 2026, after the required qualification; location, employer and experience can change it.</p>
    <div ref={viewportRef} className="relative h-[68vh] min-h-[500px] max-h-[820px] overflow-hidden bg-white touch-none select-none" onPointerDown={(event) => { if ((event.target as HTMLElement).closest("button")) return; dragRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y, pointerId: event.pointerId }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { const drag = dragRef.current; if (!drag || drag.pointerId !== event.pointerId) return; setPan({ x: drag.panX + event.clientX - drag.x, y: drag.panY + event.clientY - drag.y }); }} onPointerUp={(event) => { if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }}>
      <div className="absolute left-0 top-0 origin-top-left transition-transform duration-150" style={{ width: layout.width, height: layout.height, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
        <svg aria-hidden="true" className="absolute inset-0 overflow-visible" width={layout.width} height={layout.height}>
          {layout.edges.map(({ from, to, color }) => { const sx = from.x + NODE_WIDTH; const sy = from.y + NODE_HEIGHT / 2; const ex = to.x; const ey = to.y + NODE_HEIGHT / 2; const curve = Math.max(48, (ex - sx) * .48); return <path key={`${from.id}->${to.id}`} d={`M ${sx} ${sy} C ${sx + curve} ${sy}, ${ex - curve} ${ey}, ${ex} ${ey}`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" className="mindmap-branch" />; })}
        </svg>
        {layout.nodes.map(({ node, x, y }) => {
          const open = expandedSet.has(node.id);
          const colors = NODE_COLORS[node.kind] || NODE_COLORS.default;
          return <button key={node.id} type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => toggleNode(node)} aria-expanded={node.children?.length ? open : undefined} className={`absolute flex items-center gap-2 rounded-xl border px-3 py-2 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${colors.node}`} style={{ left: x, top: y, width: NODE_WIDTH, minHeight: NODE_HEIGHT }} title={node.children?.length ? `${open ? "Collapse" : "Expand"} ${node.label}` : node.label}>
            {node.children?.length ? <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-black ${colors.icon}`}>{open ? "−" : "+"}</span> : <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${colors.dot}`} />}
            <span className="min-w-0">
              <span className="block line-clamp-2 text-[13px] font-semibold leading-4">{node.label}</span>
              {node.subtitle && <span className="mt-1 block line-clamp-2 text-[10px] font-medium leading-3 text-slate-600">{node.subtitle}</span>}
            </span>
          </button>;
        })}
      </div>
    </div>
    {activeRoadmap && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white p-4 sm:px-7"><p className="text-sm text-slate-600"><b className="text-slate-900">Selected:</b> {activeRoadmap.title}{activeProgram ? ` · ${activeProgram.title}` : " · choose a course option for its duration and detailed PDF"}</p>{activeProgram ? <button type="button" onClick={downloadRoadmap} disabled={downloading} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-60">{downloading ? "Preparing PDF…" : "Download selected roadmap PDF"}</button> : <span className="text-xs font-semibold text-slate-600">Open “Courses & diploma choices” and select one path.</span>}</div>}
    {activeRoadmap && activeProgram && <div className="pointer-events-none fixed left-[-12000px] top-0 -z-10 w-[900px]" aria-hidden="true"><RoadmapPdf roadmap={activeRoadmap} program={activeProgram} junior={junior} graduate={isGraduate} user={user} assessment={assessment} institution={institution} /></div>}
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
function layoutMindMap(root: MindNode, expanded: Set<string>) {
  const nodes: Array<{ node: MindNode; x: number; y: number }> = [];
  const edges: Array<{ from: { id: string; x: number; y: number }; to: { id: string; x: number; y: number }; color: string }> = [];
  const subtreeHeight = (node: MindNode): number => {
    const children = expanded.has(node.id) ? node.children || [] : [];
    return children.length ? children.reduce((sum, child) => sum + subtreeHeight(child), 0) + ROW_GAP * (children.length - 1) : NODE_HEIGHT;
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

function RoadmapPdf({ roadmap, program, junior, graduate, user, assessment, institution }: { roadmap: Roadmap; program: ProgramChoice; junior: boolean; graduate: boolean; user: User; assessment: Assessment; institution: { name: string; logoUrl: string | null } | null }) {
  return <article data-career-roadmap-pdf className="space-y-5 bg-white p-6 text-slate-900 sm:p-8">
    <header className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-5 text-white">
      <div className="flex items-center gap-3">{institution?.logoUrl ? <img src={institution.logoUrl} alt="Institution logo" crossOrigin="anonymous" className="h-12 w-12 rounded-xl bg-white object-contain p-1" /> : null}<div><p className="text-xs font-bold uppercase tracking-wider">{institution?.name || user.schoolName?.trim() || "Brainorax"}</p><h2 className="mt-1 text-xl font-black">Personal career roadmap</h2></div></div>
      <div className="text-right text-xs"><p className="font-bold">{user.name}</p><p>{user.classGrade || (graduate ? "After Graduate" : junior ? "Class 9–10" : "Class 11–12")}</p><p>{new Date(assessment.completedAt || assessment.createdAt).toLocaleDateString()}</p></div>
    </header>
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5"><p className="text-xs font-black uppercase tracking-widest text-indigo-700">Selected category · {roadmap.group}</p><h3 className="mt-1 text-2xl font-black">{roadmap.title}</h3><p className="mt-2 text-sm leading-6">{roadmap.why}</p><p className="mt-3 text-xs text-slate-600">For {graduate ? "After Graduate career exploration" : junior ? "Class 9–10 exploration" : "Class 11–12 course and career planning"}. Use this as a research guide, not a fixed choice.</p></section>
    <section className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5"><h3 className="text-lg font-black">Selected course or skill path</h3><h4 className="mt-1 text-xl font-black">{program.title}</h4><p className="mt-2 text-sm leading-6"><b>Typical duration:</b> {program.duration}</p><h5 className="mt-4 font-black">Representative subjects / learning topics</h5><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{program.study.map((item) => <li key={item}>{item}</li>)}</ul><h5 className="mt-4 font-black">Possible first posts · approximate 2026 India annual salary</h5><ul className="mt-2 space-y-2 text-sm">{program.roles.map((item) => <li key={item} className="flex flex-wrap justify-between gap-2 rounded-lg border border-cyan-100 bg-white p-3"><span>{item}</span><b>{salaryEstimate(roadmap.id, item)}</b></li>)}</ul><p className="mt-2 text-xs text-slate-600">These are indicative entry-level planning ranges, not a promise or guaranteed placement. Pay differs by city, employer, experience and qualification.</p></section>
    <section className="rounded-2xl border border-violet-200 bg-violet-50 p-5"><h3 className="text-lg font-black">Your route to explore</h3><ol className="mt-3 grid gap-2 sm:grid-cols-2">{roadmap.route.map((step, index) => <li key={`${index}-${step}`} className="flex gap-3 rounded-xl border border-violet-100 bg-white p-3 text-sm"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-black text-white">{index + 1}</span><span>{step}</span></li>)}</ol></section>
    <section className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5"><h3 className="font-black">Skills to build</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{roadmap.skills.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><h3 className="font-black">What to verify before choosing</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{roadmap.checks.map((item) => <li key={item}>{item}</li>)}</ul></div></section>
    <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-5"><h3 className="font-black">A first practical action</h3><p className="mt-1 text-sm leading-6">{roadmap.project}</p></section>
    <footer className="rounded-xl bg-slate-900 p-4 text-xs leading-5 text-white">Salary bands are broad estimates for India in 2026, shown as annual starting ranges for planning. They are not official pay scales and do not guarantee a job or income. Verify current course eligibility, duration, entrance requirements, fees, professional registration and local job listings before deciding. This assessment is exploratory guidance, not a prediction of admission, employment or salary.</footer>
  </article>;
}
