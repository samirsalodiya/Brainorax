"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useLanguage } from "@/components/language-context";
import type { LanguageCode } from "@/lib/languages";
import type { Assessment, CareerReport, User } from "@/lib/types";
import { CareerRoadmapExplorer } from "@/components/career-roadmap-explorer";
import { GuidebookWorksheet } from "@/components/guidebook-worksheets";

type Props = {
  name: string;
  institutionName?: string;
  classGrade: string;
  assessmentId?: string;
  role: User["role"];
  report: CareerReport;
  assessment?: Assessment;
  user?: User;
  onDownload: (language: GuideLanguage) => void;
  downloading: boolean;
  previewOnly?: boolean;
  enableWorksheets?: boolean;
  onBack?: () => void;
};

type GuideLanguage = "en" | "hinglish";

const pageGuides = [
  { title: "How to use this guide", intro: "Use one page at a time. Treat every suggestion as a starting point: check current school, board, college and exam information before making a decision.", actions: ["Circle one question you want to explore.", "Write down what you already know.", "Choose one small action for this week."] },
  { title: "Read your assessment as a snapshot", intro: "Your assessment reflects the answers you gave today. It can help you notice interests and working preferences; it does not decide your future or predict a guaranteed outcome.", actions: ["Which result feels most like you?", "Which result would you like to learn more about?", "Ask a trusted adult or teacher what evidence they have noticed."] },
  { title: "Notice your strengths in action", intro: "Strengths become useful when you can connect them to real examples from class, home, hobbies or group work.", actions: ["Write two moments when you felt engaged.", "Name the action you took in each moment.", "Ask what skill those actions may show."] },
  { title: "Explore stream options", intro: "Compare available subject combinations with your interests, learning preferences, school offerings and future eligibility requirements.", actions: ["List the subject combinations your school offers.", "Check prerequisites for three courses or careers you are curious about.", "Discuss workload and flexibility with a teacher or counsellor."] },
  { title: "Choose subjects with evidence", intro: "A good subject decision considers curiosity, current preparation, course requirements and the support available to you.", actions: ["Rate interest and confidence separately for each subject.", "Review recent classwork rather than one exam alone.", "Record questions to ask before selecting subjects."] },
  { title: "Build a career research shortlist", intro: "Keep several possibilities open while you learn what the day-to-day work actually involves.", actions: ["Choose three roles connected to your interests.", "For each, note typical tasks, required study and one uncertainty.", "Use official course pages and speak with someone familiar with the field."] },
  { title: "Check courses and eligibility", intro: "Course names, admission rules and accepted subjects can change. Verify details with the institution and official admission notices.", actions: ["Write the course and institution name.", "Check current eligibility, subjects, dates and fees on official sources.", "Save the source link and the date you checked it."] },
  { title: "Plan entrance-exam research", intro: "Not every pathway requires the same exam. Confirm whether an exam applies to your chosen course and the current syllabus and schedule.", actions: ["List only exams required for your shortlist.", "Find the official information page for each exam.", "Add important dates to a calendar after verifying them."] },
  { title: "Create a steady study routine", intro: "A routine should fit your actual week and leave room for rest, school responsibilities and adjustments.", actions: ["Choose two focused study blocks for this week.", "Set a small, specific outcome for each block.", "Review what worked and adjust next week."] },
  { title: "Strengthen a skill through practice", intro: "Small projects help you explore a subject and create examples of what you have learned.", actions: ["Pick one skill related to a career you are exploring.", "Choose a beginner-friendly task you can complete safely.", "Save the result and write one thing you learned."] },
  { title: "Build a project portfolio", intro: "A portfolio can include school projects, creative work, experiments, writing or community activities. Explain your own contribution clearly.", actions: ["Choose one piece of work you are proud of.", "Describe the goal, your steps and what you would improve.", "Ask permission before sharing work that includes other people."] },
  { title: "Ask for useful guidance", intro: "A good conversation helps you gather information without handing your decision to someone else.", actions: ["Prepare two specific questions.", "Ask a teacher, counsellor, family member or trusted professional.", "Compare advice with current official information."] },
  { title: "Discuss cost and practical support", intro: "Study plans should account for fees, travel, time, accessibility and available support. Confirm costs directly with institutions.", actions: ["List likely costs and what still needs checking.", "Look for official scholarships or fee-support information.", "Discuss practical constraints early with your family or school."] },
  { title: "Your next 30 days", intro: "Use this page to turn ideas into a manageable follow-up plan. Keep the plan flexible and celebrate learning as well as completed tasks.", actions: ["Week 1: verify one course or career pathway.", "Week 2: speak with one trusted guide and note their advice.", "Week 3: try one small learning activity or project.", "Week 4: review your notes and choose the next step."] },
];

const hinglishPageGuides = [
  { title: "Is guide ka use kaise karein", intro: "Har page ko ek baar mein use karein. Har suggestion ko shuruaat samjhein: decision lene se pehle school, board, college aur exam ki current details check karein.", actions: ["Explore karne ke liye ek sawal circle karein.", "Jo aap pehle se jaante hain, use likhein.", "Is hafte ke liye ek chhota action chunein."] },
  { title: "Assessment ko ek snapshot samjhein", intro: "Aapka assessment aaj diye gaye answers ko dikhata hai. Yeh interests aur work preferences samajhne mein madad kar sakta hai; yeh aapka future decide ya guarantee nahi karta.", actions: ["Kaunsa result aapko apne jaisa lagta hai?", "Kis result ke baare mein aur jaan-na chahenge?", "Kisi trusted adult ya teacher se poochhein ki unhone aapki kaunsi strengths dekhi hain."] },
  { title: "Apni strengths ko kaam mein dekhein", intro: "Strengths tab useful hoti hain jab aap unhe class, ghar, hobbies ya group work ke real examples se jod paate hain.", actions: ["Aise do moments likhein jab aap kisi kaam mein engaged the.", "Har moment mein aapne kya action liya, note karein.", "Sochiye ki un actions se kaunsi skill dikh sakti hai."] },
  { title: "Stream options explore karein", intro: "Available subject combinations ko apne interests, learning preferences, school options aur future eligibility requirements ke saath compare karein.", actions: ["Apne school ke available subject combinations ki list banayein.", "Teen courses ya careers ke prerequisites check karein.", "Workload aur flexibility ke baare mein teacher ya counsellor se baat karein."] },
  { title: "Evidence ke saath subjects chunein", intro: "Subject decision mein curiosity, current preparation, course requirements aur available support sab consider karein.", actions: ["Har subject mein interest aur confidence ko alag-alag rate karein.", "Sirf ek exam ke bajay recent classwork review karein.", "Subjects choose karne se pehle poochhne wale sawal likhein."] },
  { title: "Career research ki shortlist banayein", intro: "Kuch possibilities open rakhein aur jaan-ne ki koshish karein ki us kaam mein roz kya karna hota hai.", actions: ["Apne interests se jude teen roles chunein.", "Har role ke typical tasks, required study aur ek unanswered sawal likhein.", "Official course pages dekhein aur field ko samajhne wale kisi vyakti se baat karein."] },
  { title: "Courses aur eligibility check karein", intro: "Course names, admission rules aur accepted subjects badal sakte hain. Institution aur official admission notices se details verify karein.", actions: ["Course aur institution ka naam likhein.", "Official source par current eligibility, subjects, dates aur fees check karein.", "Source link aur check karne ki date save karein."] },
  { title: "Entrance-exam research plan karein", intro: "Har pathway ke liye ek jaisa exam zaruri nahi hota. Confirm karein ki aapke chosen course ke liye exam chahiye ya nahi, aur current syllabus aur schedule check karein.", actions: ["Sirf shortlist ke liye required exams note karein.", "Har exam ka official information page dhoondhein.", "Dates verify karne ke baad calendar mein add karein."] },
  { title: "Regular study routine banayein", intro: "Routine aapke actual week ke hisaab se ho aur usmein rest, school ki responsibilities aur changes ke liye jagah ho.", actions: ["Is hafte ke liye do focused study blocks chunein.", "Har block ka ek chhota, specific outcome set karein.", "Dekhein kya kaam aaya aur agle hafte routine adjust karein."] },
  { title: "Practice se ek skill grow karein", intro: "Chhote projects se aap kisi subject ko explore kar sakte hain aur apni learning ke examples bana sakte hain.", actions: ["Explore kiye ja rahe career se judi ek skill chunein.", "Ek beginner-friendly task chunein jo safely complete ho sake.", "Apna result save karein aur ek learning note karein."] },
  { title: "Project portfolio banayein", intro: "Portfolio mein school projects, creative work, experiments, writing ya community activities ho sakti hain. Apna contribution clearly batayein.", actions: ["Apne pasand ke ek kaam ko chunein.", "Uska goal, apne steps aur kya improve karenge, likhein.", "Doosron ka kaam share karne se pehle permission lein."] },
  { title: "Useful guidance maangein", intro: "Achhi conversation se information milti hai, lekin decision aapke haath mein rehta hai.", actions: ["Do specific questions pehle se taiyar karein.", "Teacher, counsellor, family member ya trusted professional se poochhein.", "Advice ko current official information ke saath compare karein."] },
  { title: "Cost aur practical support par baat karein", intro: "Study plans mein fees, travel, time, accessibility aur available support consider karein. Costs institution se directly verify karein.", actions: ["Possible costs aur jo details check karni hain, likhein.", "Official scholarships ya fee-support options dhoondhein.", "Practical constraints par family ya school ke saath pehle baat karein."] },
  { title: "Apne agle 30 din plan karein", intro: "Ideas ko manageable follow-up plan mein badlein. Plan flexible rakhein aur learning ko bhi progress samjhein.", actions: ["Week 1: ek course ya career pathway verify karein.", "Week 2: ek trusted guide se baat karke advice note karein.", "Week 3: ek chhoti learning activity ya project try karein.", "Week 4: notes review karein aur agla step chunein."] },
];

type StagePage = { title: string; intro: string; actions: string[] };
const juniorStagePages: Record<number, StagePage> = {
  3: { title: "Explore stream options for Class 11", intro: "Keep more than one option open while you learn what your school offers and what each subject combination involves.", actions: ["List the Science, Commerce, Humanities and vocational combinations available at your school.", "For two options, write what interests you and what you want to learn more about.", "Ask a teacher about workload, subject flexibility and support."] },
  4: { title: "Compare subjects with your experience", intro: "A subject choice can consider curiosity, recent classwork, effort and course requirements together.", actions: ["Rate your interest in each subject from 1–5 separately from marks.", "Choose one recent assignment that shows what you enjoyed or found challenging.", "Write one question to ask before selecting the subject."] },
  5: { title: "Create a stream exploration shortlist", intro: "Use the options surfaced in your report as research prompts. They do not decide which stream you must take.", actions: ["Choose two subject combinations to explore.", "For each, list one course or activity it could connect to and one thing to verify.", "Compare your notes with school availability and trusted guidance."] },
  6: { title: "Connect subjects to future courses", intro: "Course prerequisites vary. Check current requirements before treating any subject as necessary or sufficient.", actions: ["Pick two courses you are curious about.", "Check accepted subjects and eligibility on official course pages.", "Save each source and the date you checked it."] },
  7: { title: "Try a low-pressure subject experiment", intro: "A small activity can help you notice whether you enjoy a subject’s way of thinking.", actions: ["Pick one topic from a subject combination you are considering.", "Try a safe 30–60 minute activity, lesson or beginner project.", "Note what felt interesting and what you would like explained."] },
  8: { title: "Plan a balanced school-week routine", intro: "A useful plan fits your actual classes, rest and responsibilities; adjust it when you learn what works.", actions: ["Choose two short study blocks for this week.", "Give each block one clear outcome, such as reviewing a topic or asking a question.", "At week’s end, note what helped and revise the plan."] },
  13: { title: "Your next 30 days: stream exploration", intro: "Use the month to gather information and try small activities, then review your options with someone you trust.", actions: ["Week 1: list available subject combinations and questions.", "Week 2: verify two course prerequisites from official sources.", "Week 3: try one subject activity and discuss options with a teacher.", "Week 4: compare what you learned; keep the decision flexible until you have enough information."] },
};
const seniorStagePages: Record<number, StagePage> = {
  3: { title: "Shortlist courses after Class 12", intro: "Use your interests and current subjects to research several possible courses; keep your options open while checking actual requirements.", actions: ["Choose up to three courses or pathways to investigate.", "For each, note the qualification, institution type and official information page.", "Mark what is confirmed and what still needs checking."] },
  4: { title: "Compare course eligibility", intro: "Eligibility can differ by institution and admission year. Verify details directly with current official notices.", actions: ["Write the course and institution you are considering.", "Check required subjects, minimum criteria and accepted qualifications.", "Save the official source link and the date you reviewed it."] },
  5: { title: "Verify entrance requirements", intro: "Not every course uses the same entrance process. Confirm whether an exam or other selection step applies to each option.", actions: ["List only the exams or selection steps required by your shortlisted courses.", "Use the official exam or institution website to check syllabus and dates.", "Record registration deadlines and the source you verified."] },
  6: { title: "Build an application checklist", intro: "A simple checklist can make the application process easier to review without assuming admission is guaranteed.", actions: ["List documents each institution currently asks for.", "Note application dates, fees and contact details from official sources.", "Ask a trusted adviser to review unclear requirements."] },
  7: { title: "Plan preparation around your options", intro: "Choose preparation tasks based on verified course requirements and your current schedule.", actions: ["Pick one priority requirement for your first-choice course.", "Set two manageable weekly preparation blocks.", "Track questions and adjust your schedule after a weekly review."] },
  8: { title: "Compare cost, location and support", intro: "Course decisions also involve practical factors. Confirm costs and support options with institutions before planning.", actions: ["Compare tuition, travel or living costs where relevant.", "Check official scholarship, accessibility and student-support information.", "Discuss practical needs with family or a trusted adviser."] },
  13: { title: "Your next 30 days: course planning", intro: "Turn research into a verified shortlist and a flexible preparation plan. Review current notices as dates and requirements can change.", actions: ["Week 1: shortlist up to three courses and institutions.", "Week 2: verify eligibility, selection steps and dates from official sources.", "Week 3: prepare a document and cost checklist; ask about unclear details.", "Week 4: compare options with a trusted adviser and choose the next preparation step."] },
};
const juniorStagePagesHi: Record<number, StagePage> = {
  3: { title: "Class 11 ke stream options explore karein", intro: "Jab tak school ke options aur har subject combination samajh na aaye, ek se zyada options open rakhein.", actions: ["School mein available Science, Commerce, Humanities aur vocational combinations likhein.", "Do options ke liye likhein ki kya interesting lagta hai aur kya aur samajhna hai.", "Workload, flexibility aur support ke baare mein teacher se poochhein."] },
  4: { title: "Subjects ko apne experience se compare karein", intro: "Subject choose karte waqt curiosity, recent classwork, effort aur course requirements sab consider karein.", actions: ["Har subject mein interest ko 1–5 rate karein; marks se alag rakhein.", "Ek recent assignment chunein jo bataye ki kya pasand aaya ya challenging laga.", "Subject choose karne se pehle poochhne wala ek sawal likhein."] },
  5: { title: "Stream exploration shortlist banayein", intro: "Report ke options ko research prompts samjhein. Yeh decide nahi karte ki aapko kaunsi stream leni chahiye.", actions: ["Explore karne ke liye do subject combinations chunein.", "Har option ke liye ek related course/activity aur verify karne wali ek baat likhein.", "Notes ko school ke available options aur trusted guidance se compare karein."] },
  6: { title: "Subjects ko future courses se jodein", intro: "Course prerequisites alag ho sakte hain. Kisi subject ko zaroori ya kaafi samajhne se pehle current requirements check karein.", actions: ["Curiosity wale do courses chunein.", "Official course pages par accepted subjects aur eligibility check karein.", "Source link aur check karne ki date save karein."] },
  7: { title: "Bina pressure ke subject activity try karein", intro: "Chhoti activity se pata chal sakta hai ki kisi subject ka sochne ka tareeka aapko kaisa lagta hai.", actions: ["Consider kiye ja rahe subject ka ek topic chunein.", "Safe 30–60 minute activity, lesson ya beginner project try karein.", "Likhein kya interesting laga aur kya samajhna chahenge."] },
  8: { title: "Balanced weekly study routine banayein", intro: "Plan aapki classes, rest aur responsibilities ke hisaab se ho; jo kaam kare uske mutabik adjust karein.", actions: ["Is hafte do chhote study blocks chunein.", "Har block ka ek clear outcome likhein—topic review ya ek sawal poochhna.", "Week ke end mein note karein kya helpful tha aur plan revise karein."] },
  13: { title: "Agle 30 din: stream exploration", intro: "Is mahine information jama karein aur chhoti activities try karein; phir trusted person ke saath options review karein.", actions: ["Week 1: available subject combinations aur questions likhein.", "Week 2: official sources se do course prerequisites verify karein.", "Week 3: ek subject activity try karke teacher se options discuss karein.", "Week 4: learning compare karein; enough information milne tak decision flexible rakhein."] },
};
const seniorStagePagesHi: Record<number, StagePage> = {
  3: { title: "Class 12 ke baad courses shortlist karein", intro: "Interests aur current subjects ke basis par kuch courses research karein; actual requirements verify karte hue options open rakhein.", actions: ["Research ke liye teen tak courses ya pathways chunein.", "Har course ka qualification, institution type aur official information page note karein.", "Kya confirm hai aur kya check karna baaki hai, mark karein."] },
  4: { title: "Course eligibility compare karein", intro: "Eligibility institution aur admission year ke hisaab se alag ho sakti hai. Current official notices se verify karein.", actions: ["Consider kiye ja rahe course aur institution ka naam likhein.", "Required subjects, minimum criteria aur accepted qualifications check karein.", "Official source link aur review ki date save karein."] },
  5: { title: "Entrance requirements verify karein", intro: "Har course ka entrance process same nahi hota. Har option ke liye exam ya selection step apply hota hai ya nahi confirm karein.", actions: ["Shortlisted courses ke liye required exams/selection steps hi list karein.", "Official exam ya institution site par syllabus aur dates check karein.", "Registration deadlines aur verified source note karein."] },
  6: { title: "Application checklist banayein", intro: "Checklist application process ko review karna aasaan bana sakti hai; admission guaranteed nahi hota.", actions: ["Har institution ke current required documents list karein.", "Official source se dates, fees aur contact details note karein.", "Unclear requirements trusted adviser se review karayein."] },
  7: { title: "Options ke mutabik preparation plan karein", intro: "Preparation tasks ko verified course requirements aur apne current schedule ke hisaab se chunein.", actions: ["First-choice course ki ek priority requirement chunein.", "Har week ke do manageable preparation blocks set karein.", "Questions track karein aur weekly review ke baad schedule adjust karein."] },
  8: { title: "Cost, location aur support compare karein", intro: "Course decision mein practical factors bhi hote hain. Plan karne se pehle institution se costs aur support verify karein.", actions: ["Jahan relevant ho, tuition, travel ya living costs compare karein.", "Official scholarship, accessibility aur student-support details check karein.", "Practical needs family ya trusted adviser se discuss karein."] },
  13: { title: "Agle 30 din: course planning", intro: "Research ko verified shortlist aur flexible preparation plan mein badlein. Dates aur requirements badal sakte hain, isliye notices dobara check karein.", actions: ["Week 1: teen tak courses aur institutions shortlist karein.", "Week 2: official sources se eligibility, selection steps aur dates verify karein.", "Week 3: documents aur costs checklist banayein; unclear baatein poochhein.", "Week 4: trusted adviser ke saath options compare karke agla preparation step chunein."] },
};

export function SchoolGuidebook({ name, institutionName, classGrade, assessmentId = "preview", role, report, assessment, user, onDownload, downloading, previewOnly = false, enableWorksheets = true, onBack }: Props) {
  const { lang: sharedLanguage, setLang } = useLanguage();
  const [language, setLanguage] = useState<GuideLanguage>("en");
  const [institution, setInstitution] = useState<{ name: string; logoUrl: string | null; phone: string | null; email: string | null } | null>(null);
  useEffect(() => setLanguage(sharedLanguage === "hinglish" ? "hinglish" : "en"), [sharedLanguage]);
  useEffect(() => {
    let active = true;
    fetch("/api/account/institution").then((response) => response.ok ? response.json() : null).then((data) => {
      if (active) setInstitution(data?.institution || null);
    }).catch(() => { if (active) setInstitution(null); });
    return () => { active = false; };
  }, []);
  const institutionBrandName = institution?.name || institutionName?.trim() || "Brainorax";
  const institutionBrandLogo = institution?.logoUrl || null;
  const careers = report.topCareers.slice(0, 3);
  const strengths = report.strengths.slice(0, 4);
  const isJunior = /class\s*9|class\s*10|junior/i.test(classGrade);
  const stagePages = isJunior ? (language === "hinglish" ? juniorStagePagesHi : juniorStagePages) : (language === "hinglish" ? seniorStagePagesHi : seniorStagePages);
  const sourcePages = language === "hinglish" ? hinglishPageGuides : pageGuides;
  const tailoredPages = sourcePages.map((page, index) => stagePages[index] ? { ...page, ...stagePages[index] } : page);
  const pages = previewOnly ? pageGuides.slice(0, 2) : tailoredPages;
  const copy = language === "hinglish" ? {
    edition: `${isJunior ? "Class 9–10" : "Class 11–12"} · Hinglish edition`,
    title: isJunior ? "Stream & Subject Exploration Guidebook" : "Course & Admission Planning Guidebook",
    download: "Download Hinglish PDF",
    preparing: "PDF taiyar ho raha hai…",
    preview: "Sample preview · Complete 15-page guidebook purchase ke baad available hai.",
    worksheet: "Yeh worksheet try karein",
    sources: "Admissions, exam dates, eligibility aur fees ke liye current official sources check karein.",
    prepared: "Inke liye taiyar ki gayi",
    class: "Class",
    snapshot: "Assessment results ek reflection snapshot hain, fixed decision ya guaranteed prediction nahi.",
    results: "Aapke current results mein ",
    careerAreas: " aur explore karne layak career areas hain jaise ",
    useAsPrompts: ". Inhe research prompts ki tarah use karein aur apne experience aur course requirements se compare karein.",
    strengths: "Aapki current strengths",
    strengthsEmpty: "Apne assessment report ke themes note karein jinhe aap explore karna chahte hain.",
  } : {
    edition: `${isJunior ? "Class 9–10" : "Class 11–12"} · English edition`,
    title: isJunior ? "Stream & Subject Exploration Guidebook" : "Course & Admission Planning Guidebook",
    download: "Download English PDF",
    preparing: "Preparing PDF…",
    preview: "Sample preview · The complete 15-page guidebook is available after purchase.",
    worksheet: "Try this worksheet",
    sources: "Use current official sources for admissions, exam dates, eligibility and fees.",
    prepared: "Prepared for",
    class: "Class",
    snapshot: "Assessment results are a reflection snapshot, not a fixed decision or guaranteed prediction.",
    results: "Your current results include ",
    careerAreas: " and career areas such as ",
    useAsPrompts: ". Use these as research prompts; compare them with your own experience and current course requirements.",
    strengths: "Your current strengths",
    strengthsEmpty: "Use your assessment report to note the themes you want to explore.",
  };
  return (
    <AppShell name={name} role={role}>
      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-5 sm:py-8">
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-indigo-200 bg-white/80 p-4 shadow-lg dark:border-slate-700 dark:bg-slate-900/80">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-cyan-300">{copy.edition}</p>
            <h1 className="mt-1 text-xl font-black text-slate-900 dark:text-white">{copy.title}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">Prepared for {name} · Class {classGrade}</p>
          </div>
          <div className="flex gap-2">
            {previewOnly && onBack && <button onClick={onBack} className="rounded-xl border px-4 py-2 text-sm font-bold">Back</button>}
            {!previewOnly && <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="guide-pdf-language">PDF language</label>
              <select id="guide-pdf-language" value={language} onChange={(event) => { const selected = event.target.value as GuideLanguage; setLanguage(selected); setLang(selected as LanguageCode); }} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-white">
                <option value="en">English</option>
                <option value="hinglish">Hinglish</option>
              </select>
              <button onClick={() => onDownload(language)} disabled={downloading} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{downloading ? copy.preparing : copy.download}</button>
            </div>}
          </div>
        </div>
        {previewOnly && <p className="no-print mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{copy.preview}</p>}
        {!previewOnly && assessment && user && <div className="no-print mb-6"><CareerRoadmapExplorer user={user} assessment={assessment} report={report} institution={institution ? { name: institution.name, logoUrl: institution.logoUrl } : null} /></div>}
        <div className="booklet-container mx-auto max-w-4xl space-y-5">
          {!previewOnly && <section className="pdf-page flex min-h-[680px] flex-col justify-between rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-cyan-950 p-8 text-white shadow-xl sm:p-12">
            <div>{institutionBrandLogo ? <img src={institutionBrandLogo} crossOrigin="anonymous" alt={`${institutionBrandName} logo`} className="mb-5 h-16 w-16 rounded-2xl bg-white object-contain p-2" /> : null}<p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">{institutionBrandName} · Student edition</p><h2 className="mt-16 text-4xl font-black leading-tight sm:text-5xl">{language === "hinglish" ? "Aapki Career Exploration aur Action Guide" : "Your Career Exploration & Action Guide"}</h2><p className="mt-5 max-w-2xl text-lg text-slate-200">{language === "hinglish" ? "Subjects, courses aur agle steps ko curiosity aur reliable information ke saath explore karne ke liye practical workbook." : "A practical workbook to explore subjects, courses and next steps with curiosity and reliable information."}</p></div>
            <div className="rounded-2xl border border-white/20 bg-white/10 p-5"><p><b>{copy.prepared}:</b> {name}</p><p><b>{copy.class}:</b> {classGrade}</p>{institution && (institution.phone || institution.email) ? <p className="mt-2 text-sm text-slate-200">{[institution.phone, institution.email].filter(Boolean).join(" · ")}</p> : null}<p className="mt-2 text-sm text-slate-300">{copy.snapshot}</p></div>
          </section>}
            {pages.map((page, index) => <article id={`school-guide-page-${index + 1}`} key={page.title} className="pdf-page flex min-h-[680px] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 text-slate-900 shadow-lg sm:p-10">
            <div>
              <div className="flex items-center justify-between border-b border-indigo-200 pb-3"><div className="flex items-center gap-2">{institutionBrandLogo ? <img src={institutionBrandLogo} crossOrigin="anonymous" alt="" className="h-8 w-8 rounded-md object-contain" /> : null}<p className="text-xs font-black uppercase tracking-widest text-indigo-700">{institutionBrandName} · {copy.class} {classGrade}</p></div><p className="font-mono text-xs text-slate-500">{String(index + (previewOnly ? 1 : 2)).padStart(2, "0")} / {previewOnly ? 2 : 15}</p></div>
              <h2 className="mt-8 text-3xl font-black tracking-tight">{page.title}</h2>
              <p className="mt-4 text-base leading-7 text-slate-700">{index === 1 && !previewOnly && (careers.length > 0 || strengths.length > 0) ? <>{copy.results}{strengths.length ? <b>{strengths.join(", ")}</b> : (language === "hinglish" ? "kuch areas explore karne ke liye" : "several areas to explore")}{careers.length ? <>{copy.careerAreas}<b>{careers.map((career) => career.title).join(", ")}</b></> : null}{copy.useAsPrompts}</> : page.intro}</p>
              <h3 className="mt-8 text-sm font-black uppercase tracking-wider text-cyan-800">{copy.worksheet}</h3>
              {previewOnly || !enableWorksheets || ![4, 11, 13].includes(index) ? <ol className="mt-3 space-y-4">{page.actions.map((action, actionIndex) => <li key={action} className="flex gap-3 rounded-2xl border border-slate-200 p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-black text-white">{actionIndex + 1}</span><span className="text-sm leading-6">{action}</span></li>)}</ol> : <p className="mt-2 text-xs text-slate-600">{language === "hinglish" ? "Aapke notes aur progress account ke saath sync hote hain." : "Your entries and progress sync with your account."}</p>}
              {!previewOnly && enableWorksheets && index === 4 && <div className="mt-5"><GuidebookWorksheet kind="compare-options" assessmentId={assessmentId} language={language} /></div>}
              {!previewOnly && enableWorksheets && index === 11 && <div className="mt-5"><GuidebookWorksheet kind="conversation" assessmentId={assessmentId} language={language} /></div>}
              {!previewOnly && enableWorksheets && index === 13 && <div className="mt-5"><GuidebookWorksheet kind="action-plan" assessmentId={assessmentId} language={language} /></div>}
              {index === 1 && !previewOnly && <div className="mt-6 rounded-2xl bg-indigo-50 p-4"><p className="text-xs font-black uppercase tracking-wider text-indigo-800">{copy.strengths}</p><p className="mt-2 text-sm text-slate-700">{strengths.length ? strengths.join(" · ") : copy.strengthsEmpty}</p></div>}
            </div>
            <p className="mt-8 border-t border-slate-200 pt-3 text-xs text-slate-500">{copy.sources} Page {index + (previewOnly ? 1 : 2)} of {previewOnly ? 2 : 15}</p>
          </article>)}
        </div>
      </main>
      <style jsx global>{`@media print { @page { size: A4 portrait; margin: 12mm; } .no-print { display:none !important; } .graduate-guide-pages, .booklet-container { max-width:100% !important; } .pdf-page { break-after:page; page-break-after:always; box-shadow:none !important; margin:0 !important; min-height:260mm !important; } }`}</style>
    </AppShell>
  );
}
