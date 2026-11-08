"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import type { Assessment, User } from "@/lib/types";
import { GuidebookWorksheet } from "@/components/guidebook-worksheets";
import { CareerRoadmapExplorer } from "@/components/career-roadmap-explorer";

const pages = [
  {
    title: "After Graduate Career Planning Guide",
    intro: "A practical workbook to turn your reflections into small, testable career steps. Use it to explore options and choose the next steps that fit your goals.",
    actions: ["Start with roles that connect to your degree, interests, and existing experience.", "Keep two or three options open while you gather evidence.", "Discuss important decisions with a mentor, faculty member, or career adviser.", "Write down what you would like to learn next and use it to shape your plan."],
  },
  {
    title: "1 · Explore roles before choosing one",
    intro: "Use your selected response themes as research prompts. Verify every role against current job descriptions and reliable employer information.",
    actions: ["Choose two role titles that sound interesting and collect five recent job descriptions for each.", "Compare recurring tasks, required skills, entry requirements, and work setting.", "Mark requirements as already practiced, partly practiced, or not yet explored.", "Speak with one person who has direct experience in a role before making a major commitment."],
  },
  {
    title: "2 · Build proof through a small project",
    intro: "Employers and mentors can understand a skill more clearly when you can show what you did and how you approached it.",
    actions: ["Pick one realistic problem connected to a target role or community need.", "Define a small deliverable that you can complete in two to four weeks.", "Record the goal, your contribution, tools used, feedback, and what changed after testing.", "Ask permission before sharing private, customer, employer, or team information."],
  },
  {
    title: "3 · Make a focused skill plan",
    intro: "Choose skills from real role requirements, then practice them in a way that creates evidence.",
    actions: ["Select one priority skill that appears repeatedly in your role research.", "Set a weekly practice target and use a trusted course, mentor, or reference.", "Create one project or work sample that demonstrates the skill.", "Review progress every two weeks and adjust the plan if the evidence suggests a better next step."],
  },
  {
    title: "4 · Prepare your application materials",
    intro: "Present accurate, specific examples of your skills, qualifications, and experience so others can understand your contribution.",
    actions: ["Tailor your resume summary and strongest evidence to each role.", "Describe projects with the problem, your actions, tools, and verifiable outcome.", "Keep a simple portfolio or work-sample folder where appropriate for the field.", "Check dates, contact details, links, and spelling before sending an application."],
  },
  {
    title: "5 · Interview and professional conversations",
    intro: "Prepare clear examples and questions. A conversation is also a chance to learn whether the role fits your needs.",
    actions: ["Prepare three examples: solving a problem, learning something, and working with others.", "Explain your contribution honestly, including what you would improve next time.", "Ask about day-to-day work, onboarding, expectations, and how success is supported.", "After a conversation, note what you learned and send a brief, respectful follow-up when appropriate."],
  },
  {
    title: "6 · A 30 / 60 / 90-day action tracker",
    intro: "Keep actions small and reviewable. Adapt this plan to your situation, finances, access, and wellbeing.",
    actions: ["Days 1–30: research two roles, identify a skill priority, and choose one small work sample.", "Days 31–60: finish the work sample, request feedback, and revise your resume or portfolio.", "Days 61–90: speak with relevant people, apply selectively where eligible, and record outcomes.", "At each review: recognize what you learned, then choose what to continue, adjust, or explore."],
  },
  { title: "7 · Your experience inventory", intro: "Useful evidence can come from study, projects, volunteering, family responsibilities, community work, or employment. Choose examples that are accurate and comfortable to share.", actions: ["Write three situations where you helped complete a task or solve a problem.", "For each, note your role, action, tools, and what you learned.", "Mark any private details that should not be shared publicly.", "Choose one example to develop into a resume or portfolio entry." ] },
  { title: "8 · Compare role options", intro: "A simple comparison can make your next research step clearer without forcing an immediate decision.", actions: ["List up to three roles you want to explore.", "For each role, note daily tasks, entry requirements, work setting, and one reliable source.", "Mark what interests you and what you would like to ask someone in the field.", "Choose one role to research further this week." ] },
  { title: "9 · Skill evidence map", intro: "Use real requirements to guide practice. A skill can grow through small, repeated attempts and useful feedback.", actions: ["Choose one skill that appears in recent role descriptions.", "Write what you have already tried, including informal or academic experience.", "Plan one practice task that fits your time and resources.", "Save a sample, note, or reflection that shows what you learned." ] },
  { title: "10 · Plan a small work sample", intro: "A focused sample can help you learn whether a type of work interests you and show your thinking to a mentor or employer.", actions: ["Choose a small, realistic task connected to one role.", "Set a two-to-four-week scope and define what ‘done’ looks like.", "List the tools, information, and support you may need.", "At the end, record feedback and one improvement for a next version." ] },
  { title: "11 · Resume evidence worksheet", intro: "Describe your contribution clearly and truthfully. Keep confidential information private.", actions: ["Task or problem: _____.", "My specific action and tools: _____.", "Evidence or outcome I can verify: _____.", "Why this example connects to the role: _____." ] },
  { title: "12 · Interview story practice", intro: "Prepare a few real examples so you can explain your approach in your own words.", actions: ["Situation: what was happening? _____.", "Task: what were you responsible for? _____.", "Action: what did you do and why? _____.", "Result or learning: what changed, and what would you try next? _____." ] },
  { title: "13 · Professional conversation plan", intro: "A short conversation with a trusted person can help you learn about everyday work and the steps people took.", actions: ["Choose someone with relevant experience or ask a mentor to suggest a contact.", "Prepare two respectful questions about the role and its learning path.", "Ask for perspective, not a job guarantee or personal referral.", "Write down one useful insight and one source to verify independently." ] },
  { title: "14 · Weekly progress check-in", intro: "A steady, manageable rhythm can help you notice progress and adjust your plan.", actions: ["One step I completed this week: _____.", "Something I learned about a role or skill: _____.", "One question I still have: _____.", "My next small step and the day I will try it: _____." ] },
];

const hinglishPages = [
  ["After Graduate Career Planning Guide", "Yeh practical workbook aapke reflections ko chhote, testable career steps mein badalne ke liye hai. Options explore karein aur apne goals ke hisaab se agle steps chunein.", "Apni degree, interests aur existing experience se jude roles se shuru karein.", "Evidence jama karte waqt do ya teen options open rakhein.", "Bade decisions mentor, faculty member ya career adviser ke saath discuss karein.", "Aage kya seekhna chahte hain use likhein aur apna plan uske hisaab se banayein."],
  ["1 · Role choose karne se pehle explore karein", "Apne response themes ko research prompts ki tarah use karein. Har role ko current job descriptions aur reliable employer information se verify karein.", "Do role titles chunein aur har ek ke liye paanch recent job descriptions dekhein.", "Common tasks, skills, entry requirements aur work setting compare karein.", "Requirements ko mark karein: practice kiya hai, thoda kiya hai, ya abhi explore nahi kiya.", "Bada decision lene se pehle us role ka experience rakhne wale kisi insaan se baat karein."],
  ["2 · Chhote project se apna kaam dikhayein", "Aap kya karte hain aur kaise sochte hain, yeh skill ka evidence dikhane se samajhna aasaan hota hai.", "Target role ya community need se judi ek realistic problem chunein.", "Aisa chhota output define karein jo do se chaar hafton mein ho sake.", "Goal, apna contribution, tools, feedback aur testing ke baad hue changes note karein.", "Private, employer, customer ya team information share karne se pehle permission lein."],
  ["3 · Focused skill plan banayein", "Real role requirements se skills chunein aur unki practice aise karein jisse evidence bhi bane.", "Apni role research mein baar-baar dikhne wali ek priority skill chunein.", "Weekly practice goal set karein aur trusted course, mentor ya reference use karein.", "Ek project ya work sample banayein jo skill ko dikhaye.", "Har do hafton mein progress review karein aur evidence ke hisaab se plan adjust karein."],
  ["4 · Job application material tayyar karein", "Apni skills, qualifications aur experience ke sahi, specific examples dikhayein, taaki aapka contribution samajhna aasaan ho.", "Har role ke liye resume summary aur sabse relevant evidence tailor karein.", "Project ko problem, apne actions, tools aur verify hone wale result ke saath describe karein.", "Field ke liye useful ho to simple portfolio ya work-sample folder rakhein.", "Application bhejne se pehle dates, contact details, links aur spelling check karein."],
  ["5 · Interview aur professional baatcheet", "Clear examples aur questions tayyar rakhein. Conversation se yeh bhi samjhein ki role aapki needs se match karta hai ya nahi.", "Teen examples tayyar karein: problem solve karna, kuch seekhna aur doosron ke saath kaam karna.", "Apna contribution honestly batayein aur yeh bhi ki agli baar kya behtar karenge.", "Daily work, onboarding, expectations aur support ke baare mein poochhein.", "Conversation ke baad jo seekha use note karein; zaroori ho to respectful follow-up bhejein."],
  ["6 · 30 / 60 / 90 din ka action tracker", "Actions chhote aur review karne layak rakhein. Apni situation, finances, access aur wellbeing ke mutabik plan badlein.", "Din 1–30: do roles research karein, ek skill priority chunein aur chhota work sample decide karein.", "Din 31–60: sample poora karein, feedback maangein aur resume ya portfolio revise karein.", "Din 61–90: relevant logon se baat karein, eligible roles ke liye chuninda applications karein aur outcomes note karein.", "Har review mein apni learning pehchanein, phir decide karein ki kya continue, adjust ya explore karna hai."],
  ["7 · Apne experience ki list", "Useful evidence padhai, projects, volunteering, family responsibilities, community work ya job se aa sakta hai. Wahi examples chunein jo sahi hon aur share karne mein aap comfortable hon.", "Aisi teen situations likhein jahan aapne task poora karne ya problem solve karne mein madad ki.", "Har example mein apna role, action, tools aur learning likhein.", "Jo private details public share nahi karni hain unhe mark karein.", "Ek example chunein jise resume ya portfolio entry bana sakein."],
  ["8 · Role options compare karein", "Simple comparison aapka agla research step clear kar sakta hai; abhi turant final choice karna zaroori nahi.", "Explore karne ke liye teen tak roles likhein.", "Har role ke daily tasks, entry requirements, work setting aur ek reliable source note karein.", "Likhein ki kis baat mein interest hai aur field ke kisi insaan se kya poochhna hai.", "Is hafte research ke liye ek role chunein."],
  ["9 · Skill evidence map", "Real requirements ko practice guide banayein. Chhoti, regular practice aur feedback se skill grow ho sakti hai.", "Recent role descriptions mein baar-baar aane wali ek skill chunein.", "Aapne ab tak kya try kiya, informal ya academic experience ke saath likhein.", "Apne time aur resources ke hisaab se ek practice task plan karein.", "Learning dikhane wala sample, note ya reflection save karein."],
  ["10 · Chhota work sample plan karein", "Focused sample se aap jaan sakte hain ki kaam aapko kaisa lagta hai aur apni soch mentor ya employer ko dikha sakte hain.", "Ek role se juda chhota, realistic task chunein.", "Do se chaar hafton ka scope aur ‘done’ ka matlab tay karein.", "Zaroori tools, information aur support likhein.", "Ant mein feedback aur agle version ka ek improvement note karein."],
  ["11 · Resume evidence worksheet", "Apna contribution saaf aur sachchai se batayein. Confidential details private rakhein.", "Task ya problem: _____.", "Mera specific action aur tools: _____.", "Verify kiya ja sakne wala evidence ya outcome: _____.", "Yeh example role se kaise juda hai: _____."],
  ["12 · Interview story practice", "Kuch real examples tayyar rakhein, taaki apna approach apne shabdon mein samjha sakein.", "Situation: kya ho raha tha? _____.", "Task: aapki responsibility kya thi? _____.", "Action: aapne kya aur kyun kiya? _____.", "Result ya learning: kya badla aur agali baar kya try karenge? _____."],
  ["13 · Professional conversation plan", "Trusted person se chhoti conversation se daily work aur logon ke learning steps samajh sakte hain.", "Relevant experience wale kisi insaan ko chunein ya mentor se contact suggest karne ko kahein.", "Role aur learning path par do respectful questions tayyar karein.", "Perspective maangein; job guarantee ya personal referral ki expectation na rakhein.", "Ek useful insight aur independently verify karne wala source note karein."],
  ["14 · Weekly progress check-in", "Manageable routine se progress notice karna aur plan adjust karna aasaan hota hai.", "Is hafte maine yeh step complete kiya: _____.", "Role ya skill ke baare mein yeh seekha: _____.", "Mera ek bacha hua sawaal: _____.", "Mera agla chhota step aur jis din try karunga/karungi: _____."],
];

export function GraduateGuidebook({
  user,
  assessment,
  lang,
  onDownload,
  downloading,
}: {
  user: User;
  assessment: Assessment;
  lang: string;
  onDownload: () => void;
  downloading: boolean;
}) {
  const [translations, setTranslations] = useState<string[]>([]);
  const profile = assessment.report?.graduateProfile;
  const sourceTexts = [
    ...pages.flatMap((page) => [page.title, page.intro, ...page.actions]),
    "Themes from your answers to explore",
    "Selected guidance priorities",
    "These answer themes are exploratory prompts to support further research, reflection, and conversations.",
    ...(profile?.priorities || []),
    ...(profile?.modules.flatMap((module) => [module.title, ...module.themes.map((theme) => theme.label)]) || []),
    "Practical steps",
    "Brainorax · After Graduate",
    "Prepared for",
    "Brainorax career planning resource · Review information with current, reliable sources.",
  ];

  useEffect(() => {
    let active = true;
    if (lang === "en") {
      setTranslations([]);
      return;
    }
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts: sourceTexts, target: lang }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (active && Array.isArray(data.translations)) setTranslations(data.translations);
      })
      .catch(() => setTranslations([]));
    return () => { active = false; };
  // The assessment report is immutable after completion.
  }, [lang, assessment.id]);

  const pageStride = 6;
  const insightBase = pages.length * pageStride;
  const prioritiesHeading = insightBase;
  const disclaimerIndex = insightBase + 1;
  const priorityBase = insightBase + 2;
  const moduleBase = priorityBase + (profile?.priorities.length || 0);
  const moduleIndex = new Map<string, number>();
  let moduleCursor = moduleBase;
  for (const moduleData of profile?.modules || []) {
    moduleIndex.set(moduleData.id, moduleCursor++);
    for (const theme of moduleData.themes) moduleIndex.set(`${moduleData.id}:${theme.label}`, moduleCursor++);
  }
  const practicalStepsIndex = sourceTexts.length - 4;
  const brandIndex = sourceTexts.length - 3;
  const footerIndex = sourceTexts.length - 1;
  const hinglishLabels: Record<string, string> = {
    "Themes from your answers to explore": "Aapke answers se explore karne layak themes",
    "Selected guidance priorities": "Aapke selected guidance priorities",
    "These answer themes are exploratory prompts to support further research, reflection, and conversations.": "Yeh answer themes aage research, reflection aur conversation shuru karne ke prompts hain.",
    "Practical steps": "Practical agle steps",
    "Brainorax · After Graduate": "Brainorax · After Graduate",
    "Prepared for": "Inke liye taiyaar kiya gaya",
  };
  const hinglishModule: Record<string, string> = {
    "Interests, Strengths & Transferable Skills": "Interests, strengths aur kaam aane wali skills",
    "Academic Knowledge to Practical Skills": "Padhai ke gyaan ko practical skills se jodna",
    "Internship, Project & Professional Readiness": "Internship, projects aur professional readiness",
    "Skill-Gap Analysis & Learning Roadmap": "Skill gaps aur learning roadmap",
    "Career Directions & Specialization Discovery": "Career directions aur specialization explore karna",
    "Career Action Planning & Professional Readiness": "Career action plan aur professional readiness",
  };
  const hinglishPriority: Record<string, string> = {
    "Clarity about possible entry-level roles": "Entry-level roles ke options par clarity",
    "Practical skills for a target role": "Target role ke liye practical skills",
    "Guidance for presenting projects or experience": "Projects ya experience ko present karne ki guidance",
    "A staged learning and application plan": "Learning aur applications ka step-by-step plan",
    needs_role_application_clarity: "entry-level roles par clarity",
    prioritizes_practical_skill_development: "target role ke liye practical skills",
    needs_work_evidence_guidance: "projects aur experience ko dikhane ki guidance",
    needs_staged_career_action_plan: "step-by-step career action plan",
  };
  const text = (index: number) => {
    if (translations[index]) return translations[index];
    if (lang === "hinglish") {
      if (index < insightBase) return hinglishPages[Math.floor(index / pageStride)]?.[index % pageStride] || sourceTexts[index];
      const raw = sourceTexts[index] || "";
      return hinglishLabels[raw] || hinglishModule[raw] || hinglishPriority[raw] || raw.replace(/_/g, " ");
    }
    return sourceTexts[index];
  };

  return (
    <AppShell name={user.name} role={user.role}>
      <style jsx global>{`@media print { @page { size: A4 portrait; margin: 12mm; } .no-print { display:none !important; } .graduate-guide-pages { max-width:100% !important; } .graduate-guide-page { break-after:page; page-break-after:always; box-shadow:none !important; margin:0 !important; min-height:260mm !important; } }`}</style>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">After Graduate</p><h1 className="text-2xl font-black text-slate-900 dark:text-white">Career Guidebook</h1></div>
        <div className="flex items-center gap-3"><LanguageSelector shared /><ThemeToggle /><button onClick={onDownload} disabled={downloading || (lang !== "en" && translations.length !== sourceTexts.length)} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50">{downloading ? "Preparing PDF…" : "Download guide PDF"}</button></div>
      </div>
      {assessment.report && <div className="no-print mx-auto mb-6 max-w-4xl"><CareerRoadmapExplorer user={user} assessment={assessment} report={assessment.report} institution={null} graduateProfile={profile} /></div>}
      <div className="graduate-guide-pages mx-auto max-w-4xl space-y-6">
        {pages.map((page, pageIndex) => {
          const base = pageIndex * pageStride;
          return (
            <article id={`graduate-guide-page-${pageIndex + 1}`} key={page.title} className="graduate-guide-page flex min-h-[720px] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 text-slate-900 shadow-lg md:p-10">
              <div>
                <div className="border-b-2 border-indigo-600 pb-4"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">{text(brandIndex)} · {pageIndex + 1}/{pages.length}</p><h2 className="mt-2 text-2xl font-black">{text(base)}</h2></div>
                <p className="mt-6 rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed">{text(base + 1)}</p>
                <h3 className="mt-6 font-extrabold">{pageIndex === 0 ? text(prioritiesHeading) : text(practicalStepsIndex)}</h3>
                {![6, 8, 12].includes(pageIndex) ? <ul className="mt-3 space-y-3">{page.actions.map((_, actionIndex) => <li key={actionIndex} className="flex gap-3 rounded-xl border border-slate-100 p-3 text-sm leading-relaxed"><span className="font-black text-indigo-600">{actionIndex + 1}.</span><span>{text(base + 2 + actionIndex)}</span></li>)}</ul> : <p className="mt-2 text-xs text-slate-600">{lang === "hinglish" ? "Yahan bhare gaye notes aur progress is device par save rahenge." : "Your entries and progress on this page are saved on this device."}</p>}
                {pageIndex === 0 && profile && (
                  <div className="mt-6 space-y-4">
                    {profile.priorities.length > 0 && <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-4"><h3 className="font-extrabold">{text(prioritiesHeading)}</h3><ul className="mt-2 list-disc pl-5 text-sm">{profile.priorities.map((priority, index) => <li key={priority}>{text(priorityBase + index)}</li>)}</ul></div>}
                    <p className="text-xs leading-relaxed text-slate-600">{text(disclaimerIndex)}</p>
                  </div>
                )}
                {pageIndex === 1 && profile && <div className="mt-5 grid gap-3 sm:grid-cols-2">{profile.modules.map((module) => <div key={module.id} className="rounded-xl border border-slate-200 p-3"><strong className="text-sm">{text(moduleIndex.get(module.id)!)}</strong><ul className="mt-2 space-y-1 text-xs">{module.themes.map((theme) => <li key={theme.label}>• {text(moduleIndex.get(`${module.id}:${theme.label}`)!)} · {theme.count}</li>)}</ul></div>)}</div>}
                {pageIndex === 6 && <div className="mt-5"><GuidebookWorksheet kind="action-plan" assessmentId={assessment.id} language={lang === "hinglish" ? "hinglish" : "en"} /></div>}
                {pageIndex === 8 && <div className="mt-5"><GuidebookWorksheet kind="compare-options" assessmentId={assessment.id} language={lang === "hinglish" ? "hinglish" : "en"} /></div>}
                {pageIndex === 12 && <div className="mt-5"><GuidebookWorksheet kind="conversation" assessmentId={assessment.id} language={lang === "hinglish" ? "hinglish" : "en"} /></div>}
              </div>
              <footer className="mt-8 border-t border-slate-200 pt-3 text-xs text-slate-500">{text(sourceTexts.length - 2)} · {user.name}<br />{text(footerIndex)}</footer>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
