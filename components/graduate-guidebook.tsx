"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle } from "@/components/theme";
import type { Assessment, GraduateProfile, User } from "@/lib/types";

const pages = [
  {
    title: "After Graduate Career Planning Guide",
    intro: "A practical workbook to turn your reflections into small, testable career steps. It does not promise a job or decide a career for you.",
    actions: ["Start with roles that connect to your degree, interests, and existing experience.", "Keep two or three options open while you gather evidence.", "Discuss important decisions with a mentor, faculty member, or career adviser.", "Write down what you still need to learn instead of treating uncertainty as failure."],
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
    intro: "Present accurate, specific evidence. Do not claim skills, qualifications, or experience you do not have.",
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
    actions: ["Days 1–30: research two roles, identify a skill priority, and choose one small work sample.", "Days 31–60: finish the work sample, request feedback, and revise your resume or portfolio.", "Days 61–90: speak with relevant people, apply selectively where eligible, and record outcomes.", "At each review: keep, change, or pause an action based on evidence—not on one setback."],
  },
];

const hinglishPages = [
  ["After Graduate Career Planning Guide", "Yeh practical workbook aapke reflections ko chhote, testable career steps mein badalne ke liye hai. Yeh job promise nahi karta aur aapke liye career decide nahi karta.", "Apni degree, interests aur existing experience se jude roles se shuru karein.", "Evidence jama karte waqt do ya teen options open rakhein.", "Bade decisions mentor, faculty member ya career adviser ke saath discuss karein.", "Jo seekhna baaki hai use likhein; uncertainty ko failure na samjhein."],
  ["1 · Role choose karne se pehle explore karein", "Apne response themes ko research prompts ki tarah use karein. Har role ko current job descriptions aur reliable employer information se verify karein.", "Do role titles chunein aur har ek ke liye paanch recent job descriptions dekhein.", "Common tasks, skills, entry requirements aur work setting compare karein.", "Requirements ko mark karein: practice kiya hai, thoda kiya hai, ya abhi explore nahi kiya.", "Bada decision lene se pehle us role ka experience rakhne wale kisi insaan se baat karein."],
  ["2 · Chhote project se apna kaam dikhayein", "Aap kya karte hain aur kaise sochte hain, yeh skill ka evidence dikhane se samajhna aasaan hota hai.", "Target role ya community need se judi ek realistic problem chunein.", "Aisa chhota output define karein jo do se chaar hafton mein ho sake.", "Goal, apna contribution, tools, feedback aur testing ke baad hue changes note karein.", "Private, employer, customer ya team information share karne se pehle permission lein."],
  ["3 · Focused skill plan banayein", "Real role requirements se skills chunein aur unki practice aise karein jisse evidence bhi bane.", "Apni role research mein baar-baar dikhne wali ek priority skill chunein.", "Weekly practice goal set karein aur trusted course, mentor ya reference use karein.", "Ek project ya work sample banayein jo skill ko dikhaye.", "Har do hafton mein progress review karein aur evidence ke hisaab se plan adjust karein."],
  ["4 · Job application material tayyar karein", "Sahi aur specific evidence dikhayein. Aisi skill, qualification ya experience claim na karein jo aapke paas nahi hai.", "Har role ke liye resume summary aur sabse relevant evidence tailor karein.", "Project ko problem, apne actions, tools aur verify hone wale result ke saath describe karein.", "Field ke liye useful ho to simple portfolio ya work-sample folder rakhein.", "Application bhejne se pehle dates, contact details, links aur spelling check karein."],
  ["5 · Interview aur professional baatcheet", "Clear examples aur questions tayyar rakhein. Conversation se yeh bhi samjhein ki role aapki needs se match karta hai ya nahi.", "Teen examples tayyar karein: problem solve karna, kuch seekhna aur doosron ke saath kaam karna.", "Apna contribution honestly batayein aur yeh bhi ki agli baar kya behtar karenge.", "Daily work, onboarding, expectations aur support ke baare mein poochhein.", "Conversation ke baad jo seekha use note karein; zaroori ho to respectful follow-up bhejein."],
  ["6 · 30 / 60 / 90 din ka action tracker", "Actions chhote aur review karne layak rakhein. Apni situation, finances, access aur wellbeing ke mutabik plan badlein.", "Din 1–30: do roles research karein, ek skill priority chunein aur chhota work sample decide karein.", "Din 31–60: sample poora karein, feedback maangein aur resume ya portfolio revise karein.", "Din 61–90: relevant logon se baat karein, eligible roles ke liye chuninda applications karein aur outcomes note karein.", "Har review mein evidence ke basis par action continue, change ya pause karein—ek setback se faisla na karein."],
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
    "These are exploratory response patterns, not validated scores or job-fit predictions.",
    ...(profile?.priorities || []),
    ...(profile?.modules.flatMap((module) => [module.title, ...module.themes.map((theme) => theme.label)]) || []),
    "Practical steps",
    "Brainorax · After Graduate",
    "Prepared for",
    "Brainorax career planning resource · Review information with current, reliable sources.",
  ];

  useEffect(() => {
    let active = true;
    if (lang === "en" || lang === "hinglish") {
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, assessment.id]);

  const pageStride = 6;
  const insightBase = pages.length * pageStride;
  const prioritiesHeading = insightBase;
  const disclaimerIndex = insightBase + 1;
  const priorityBase = insightBase + 2;
  const moduleBase = priorityBase + (profile?.priorities.length || 0);
  const moduleIndex = new Map<string, number>();
  let moduleCursor = moduleBase;
  for (const module of profile?.modules || []) {
    moduleIndex.set(module.id, moduleCursor++);
    for (const theme of module.themes) moduleIndex.set(`${module.id}:${theme.label}`, moduleCursor++);
  }
  const practicalStepsIndex = sourceTexts.length - 4;
  const brandIndex = sourceTexts.length - 3;
  const footerIndex = sourceTexts.length - 1;
  const hinglishLabels: Record<string, string> = {
    "Themes from your answers to explore": "Aapke answers se explore karne layak themes",
    "Selected guidance priorities": "Aapke selected guidance priorities",
    "These are exploratory response patterns, not validated scores or job-fit predictions.": "Yeh exploratory response patterns hain; validated score ya job-fit prediction nahi.",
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
        <div className="flex items-center gap-3"><LanguageSelector /><ThemeToggle /><button onClick={onDownload} disabled={downloading || (lang !== "en" && lang !== "hinglish" && translations.length !== sourceTexts.length)} className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50">{downloading ? "Preparing PDF…" : "Download guide PDF"}</button></div>
      </div>
      <div className="graduate-guide-pages mx-auto max-w-4xl space-y-6">
        {pages.map((page, pageIndex) => {
          const base = pageIndex * pageStride;
          return (
            <article key={page.title} className="graduate-guide-page flex min-h-[720px] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 text-slate-900 shadow-lg md:p-10">
              <div>
                <div className="border-b-2 border-indigo-600 pb-4"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">{text(brandIndex)} · {pageIndex + 1}/{pages.length}</p><h2 className="mt-2 text-2xl font-black">{text(base)}</h2></div>
                <p className="mt-6 rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed">{text(base + 1)}</p>
                <h3 className="mt-6 font-extrabold">{pageIndex === 0 ? text(prioritiesHeading) : text(practicalStepsIndex)}</h3>
                <ul className="mt-3 space-y-3">{page.actions.map((_, actionIndex) => <li key={actionIndex} className="flex gap-3 rounded-xl border border-slate-100 p-3 text-sm leading-relaxed"><span className="font-black text-indigo-600">{actionIndex + 1}.</span><span>{text(base + 2 + actionIndex)}</span></li>)}</ul>
                {pageIndex === 0 && profile && (
                  <div className="mt-6 space-y-4">
                    {profile.priorities.length > 0 && <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-4"><h3 className="font-extrabold">{text(prioritiesHeading)}</h3><ul className="mt-2 list-disc pl-5 text-sm">{profile.priorities.map((priority, index) => <li key={priority}>{text(priorityBase + index)}</li>)}</ul></div>}
                    <p className="text-xs leading-relaxed text-slate-600">{text(disclaimerIndex)}</p>
                  </div>
                )}
                {pageIndex === 1 && profile && <div className="mt-5 grid gap-3 sm:grid-cols-2">{profile.modules.map((module) => <div key={module.id} className="rounded-xl border border-slate-200 p-3"><strong className="text-sm">{text(moduleIndex.get(module.id)!)}</strong><ul className="mt-2 space-y-1 text-xs">{module.themes.map((theme) => <li key={theme.label}>• {text(moduleIndex.get(`${module.id}:${theme.label}`)!)} · {theme.count}</li>)}</ul></div>)}</div>}
              </div>
              <footer className="mt-8 border-t border-slate-200 pt-3 text-xs text-slate-500">{text(sourceTexts.length - 2)} · {user.name}<br />{text(footerIndex)}</footer>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
