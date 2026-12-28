(() => {
  const embedded = new URLSearchParams(window.location.search).get("embedded") === "1";
  const wrap = document.querySelector(".wrap");
  const reportNode = document.getElementById("report");
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const score = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  // Keys match the live report payload: MI/learningStyle keys and interestScores keys.
  const indicatorDescriptions = {
    learningThinking: {
      intrapersonal: "Understanding your own thoughts, emotions, strengths, and personal goals.",
      logical: "Enjoying numbers, patterns, logical reasoning, and solving problems step by step.",
      creative_expression: "Expressing ideas through imagination, innovation, art, and original thinking.",
      bodily: "Learning and expressing ideas through physical activities, movement, and hands-on experiences.",
      linguistic: "Enjoying reading, writing, speaking, storytelling, and expressing ideas through words.",
      naturalist: "Showing interest in nature, plants, animals, the environment, and the natural world.",
      interpersonal: "Understanding others, communicating effectively, cooperating, and working with people.",
      spatial: "Understanding images, shapes, designs, patterns, and how things relate in space.",
    },
    learningPreferences: {
      visual: "Preferring to explore information through pictures, diagrams, charts, videos, and visual examples.",
      kinesthetic: "Preferring to learn through practical activities, experiments, movement, and hands-on experiences.",
      auditory: "Preferring to understand information through listening, discussions, explanations, and audio content.",
    },
    interestAreas: {
      conventional: "Enjoying planning, organising tasks, managing details, and following systematic processes.",
      enterprising: "Showing interest in starting new ideas, taking initiative, leading activities, and exploring business opportunities.",
      realistic: "Enjoying real-world tasks, building things, using tools, and learning through practical experience.",
      investigative: "Being curious about how things work, exploring scientific ideas, conducting experiments, and discovering new things.",
      social: "Showing interest in people, communities, social issues, relationships, and understanding human behaviour.",
      artistic: "Enjoying original ideas, creative projects, design, art, and different ways of expressing imagination.",
    },
  };
  let livePayload = null;
  let translationRequest = 0;
  const translatedTextCache = new Map();

  function notifyParentOfHeight() {
    if (!embedded || !wrap) return;
    requestAnimationFrame(() => window.parent.postMessage({
      type: "brainorax-report-height",
      height: Math.max(document.documentElement.scrollHeight, wrap.scrollHeight),
    }, window.location.origin));
  }

  async function translateRenderedReport(language) {
    const requestId = ++translationRequest;
    if (language === "en") {
      wrap.style.visibility = "visible";
      document.getElementById("report-language-status")?.remove();
      notifyParentOfHeight();
      return;
    }

    let status = document.getElementById("report-language-status");
    if (!status) {
      status = document.createElement("div");
      status.id = "report-language-status";
      status.setAttribute("role", "status");
      status.style.cssText = "position:fixed;inset:0;z-index:20;display:grid;place-items:center;background:#f3f5fb;color:#17213a;font:700 15px/1.5 system-ui;text-align:center;padding:24px";
      document.body.append(status);
    }
    status.textContent = language === "hi" ? "आपकी रिपोर्ट चुनी हुई भाषा में तैयार हो रही है…" : "Aapki report chuni hui language mein taiyar ho rahi hai…";
    wrap.style.visibility = "hidden";

    const walker = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        const value = node.nodeValue || "";
        if (!parent || !value.trim() || parent.closest("script,style,select,option,[aria-hidden='true']")) return NodeFilter.FILTER_REJECT;
        if (/^[\d\s/|·.,%₹:–—+()-]+$/u.test(value.trim())) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    try {
      const target = language === "hing" ? "hinglish" : "hi";
      const missing = [];
      textNodes.forEach((node) => {
        const original = node.nodeValue || "";
        const key = `${target}:${original}`;
        if (translatedTextCache.has(key)) node.nodeValue = translatedTextCache.get(key);
        else missing.push({ node, original, key });
      });

      // Translate independent chunks concurrently instead of waiting on each network round trip.
      const batchSize = 45;
      const batches = [];
      for (let offset = 0; offset < missing.length; offset += batchSize) batches.push(missing.slice(offset, offset + batchSize));
      let nextBatch = 0;
      const workerCount = Math.min(5, batches.length);
      await Promise.all(Array.from({ length: workerCount }, async () => {
        while (nextBatch < batches.length) {
          const batch = batches[nextBatch++];
          if (requestId !== translationRequest) return;
          const response = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texts: batch.map((item) => item.original), target }),
          });
          if (!response.ok) throw new Error("Could not translate the report.");
          const result = await response.json();
          if (!Array.isArray(result.translations) || result.translations.length !== batch.length) throw new Error("The report translation was incomplete.");
          if (requestId !== translationRequest) return;
          batch.forEach((item, index) => {
            const translated = result.translations[index];
            translatedTextCache.set(item.key, translated);
            item.node.nodeValue = translated;
          });
        }
      }));
      if (requestId !== translationRequest) return;
      document.documentElement.lang = language === "hi" ? "hi" : "en-Latn";
      status.remove();
      wrap.style.visibility = "visible";
      window.parent.postMessage({ type: "brainorax-report-rendered" }, window.location.origin);
      notifyParentOfHeight();
    } catch {
      if (requestId !== translationRequest) return;
      status.textContent = "Language translation could not finish. Please choose the language again.";
      wrap.style.visibility = "visible";
    }
  }

  if (embedded && wrap) {
    document.body.classList.add("student-report");
    wrap.style.display = "none";
    const loading = document.createElement("main");
    loading.id = "live-report-loading";
    loading.style.cssText = "max-width:760px;margin:15vh auto;padding:24px;text-align:center;color:#17213a;font:600 16px/1.5 system-ui";
    loading.textContent = "Preparing your assessment-based report…";
    document.body.append(loading);
    document.querySelectorAll(".tools button").forEach((button) => {
      if (button.textContent.includes("Download HTML")) button.hidden = true;
    });
  }

  let sectionNumber = 0;
  const section = (title, description, body, className = "") => {
    sectionNumber += 1;
    const tags = ["RESPONSE SNAPSHOT", "INDIVIDUAL INDICATORS", "LEARNING PREFERENCES", "INTEREST PROFILE", "EXPLORE OPTIONS", "DIRECTION INDICATORS", "GROWTH OPPORTUNITIES", "NEXT OPPORTUNITIES", "LEARNING ACTIONS", "DAILY SUPPORT", "NEXT STEPS", "SUPPORTIVE DISCUSSION"];
    return `<section class="section reveal ${className}"><div class="sh"><div><h2><span class="num">${String(sectionNumber).padStart(2, "0")}</span>${escapeHtml(title)}</h2><p class="sub">${escapeHtml(description)}</p></div><span class="tag">${tags[sectionNumber - 1] || "ASSESSMENT INSIGHT"}</span></div>${body}</section>`;
  };
  const bars = (entries) => entries.length
    ? `<div class="grid">${entries.map(([label, value], index) => `<div class="chartcard">${bar(escapeHtml(label), score(value), index)}</div>`).join("")}</div>`
    : `<p class="chartcard">No response indicators are available for this section.</p>`;

  // Rank entries by value and apply +30/+15/+5/+0 bonus; show total on bar
  const boostedBars = (entries, descriptions = null) => {
    if (!entries.length) return `<p class="chartcard">No response indicators are available for this section.</p>`;
    const bonusMap = [30, 15, 5, 0];
    const ranked = [...entries]
      .map(([lbl, val, key]) => ({ lbl, key, raw: score(val) }))
      .sort((a, b) => b.raw - a.raw);
    return `<div class="grid">${ranked.map((item, rank) => {
      const bonus = bonusMap[Math.min(rank, bonusMap.length - 1)];
      const total = item.raw + bonus;
      const pct = Math.round((total / 130) * 100);
      const description = descriptions?.[item.key];
      return `<article class="chartcard mi">${gauge(item.raw, pal[rank % 8])}<div><h3>${escapeHtml(item.lbl)}</h3>${description ? `<p class="indicator-description" style="font-size:10px;line-height:1.45;margin:6px 0">${escapeHtml(description)}</p>` : ""}<p style="font-size:10px;color:#68748b;margin:5px 0">${item.raw}/100 response indicator</p><div class="bar"><div class="barline"><span>Exploration points</span><b>${total}</b></div><div class="track"><div class="fill" style="--v:${pct}%;--a:${pal[rank % 8]};--b:${pal[(rank + 1) % 8]}"></div></div></div></div></article>`;
    }).join("")}</div>`;
  };

  function renderLive(payload) {
    translationRequest += 1;
    wrap.style.visibility = "hidden";
    sectionNumber = 0;
    const { user, assessment } = payload;
    const answerCount = assessment.answeredCount;
    const report = assessment.report;
    const language = document.getElementById("lang").value;
    const hindi = language === "hi";
    const date = assessment.completedAt ? new Date(assessment.completedAt).toLocaleDateString(hindi ? "hi-IN" : "en-IN", { year: "numeric", month: "long", day: "numeric" }) : "—";
    const responseTotal = Array.isArray(assessment.questionIds) ? assessment.questionIds.length : answerCount;
    const interests = Object.entries(report.interestScores || {}).map(([key, value]) => [
      ({ realistic: "Practical & hands-on", investigative: "Science & discovery", artistic: "Creative expression", social: "People & society", enterprising: "Enterprise & initiative", conventional: "Structure & organisation" })[key] || key,
      value,
      key,
    ]);
    const mi = (report.miScores || []).map((item) => [hindi ? item.labelHi || item.label : item.label, item.value, item.key]);
    const learning = (report.learningStyle || []).map((item) => [hindi ? item.labelHi || item.label : item.label, item.value, item.key]);
    const rawStreams = (report.streamScores || []).map((item) => ({
      label: hindi ? item.labelHi || item.label : item.label,
      value: score(item.value),
    }));
    // Apply rank bonuses: 1st=+30, 2nd=+15, 3rd=+5, 4th=+0
    const rankBonuses = [30, 15, 5, 0];
    const rankedValues = [...rawStreams].map((item) => item.value).sort((a, b) => b - a);
    const boostedStreams = rawStreams.map((item) => {
      const rank = rankedValues.indexOf(item.value);
      const tiedCount = rankedValues.filter((v) => v === item.value).length;
      const tiedBonuses = rankBonuses.slice(rank, rank + tiedCount);
      const bonus = tiedBonuses.length
        ? Math.round(tiedBonuses.reduce((s, v) => s + v, 0) / tiedBonuses.length)
        : rankBonuses[Math.min(rank, rankBonuses.length - 1)];
      return { ...item, bonus, total: item.value + bonus };
    }).sort((a, b) => b.total - a.total || b.value - a.value || a.label.localeCompare(b.label));
    const careers = (report.topCareers || []).slice(0, 3);
    const strengths = hindi ? report.strengthsHi || report.strengths || [] : report.strengths || [];
    const mindset = score(report.mindsetScore);
    const aptitude = score(report.aptitudeScore);
    const summary = hindi ? report.summaryHi || report.summary : report.summary;
    const lowerInterests = [...interests].sort((a, b) => Number(a[1]) - Number(b[1])).slice(0, 3);
    const dailyTools = language === "hing" ? {
      title: "Daily support: Career Guide aur LIFE365",
      description: "Guidebook options explore karne mein help karta hai; LIFE365 roz ki chhoti practice se useful skills build karne mein.",
      guideTitle: "Career Guidebook",
      guideText: "Jab guidebook account mein available ho, ek pathway ko step by step dekhein.",
      guideDetail: "Subjects, eligibility aur study route samjhein. School ya counsellor se verify karne ke liye ek question note karein. Guide options explore karne mein help karta hai, future decide nahi karta.",
      challengeTitle: "LIFE365 Personality Development",
      challengeText: "Daily challenge ka ek chhota task karein aur us par reflect karein.",
      challengeDetail: "Self-awareness, communication, thoughtful decisions aur teamwork ko everyday situations mein practise karein. Apni pace par karein—yeh reflection hai, marks ka test nahi.",
      routine: "Roz ka simple idea: Guidebook se ek useful detail explore karein, aaj ka LIFE365 task karein, aur ek baat note karein jo aapne seekhi ya poochni hai."
    } : hindi ? {
      title: "रोज़ की मदद: Career Guide और LIFE365",
      description: "Guidebook विकल्पों को समझने में मदद करती है; LIFE365 रोज़ के छोटे अभ्यास से उपयोगी skills बनाने में।",
      guideTitle: "Career Guidebook",
      guideText: "जब guidebook आपके account में उपलब्ध हो, एक pathway को धीरे-धीरे समझें।",
      guideDetail: "Subjects, eligibility और पढ़ाई के रास्ते देखें। School या counsellor से जाँचने के लिए एक सवाल लिखें। Guide विकल्प खोजने में मदद करती है, भविष्य तय नहीं करती।",
      challengeTitle: "LIFE365 Personality Development",
      challengeText: "Daily challenge का एक छोटा task करें और उस पर विचार करें।",
      challengeDetail: "Self-awareness, communication, सोच-समझकर निर्णय और teamwork को रोज़मर्रा की स्थितियों में अभ्यास करें। अपनी गति से करें—यह reflection है, अंकों की परीक्षा नहीं।",
      routine: "रोज़ का सरल तरीका: Guidebook से एक उपयोगी बात समझें, आज का LIFE365 task करें, और सीखी या पूछनी वाली एक बात लिखें।"
    } : {
      title: "Daily Support: Career Guide & LIFE365",
      description: "The Guidebook helps you explore options; LIFE365 adds a small daily practice to build useful skills.",
      guideTitle: "Career Guidebook",
      guideText: "When the Guidebook is available in your account, explore one pathway at a time.",
      guideDetail: "Review subjects, eligibility and study routes. Note one question to verify with your school or counsellor. The Guidebook helps you explore options; it does not decide your future.",
      challengeTitle: "LIFE365 Personality Development",
      challengeText: "Try one small task from the daily challenge and reflect on it.",
      challengeDetail: "Practise self-awareness, communication, thoughtful choices and teamwork in everyday situations. Go at your own pace; this is reflection, not a test or a marks score.",
      routine: "A simple daily idea: explore one useful Guidebook detail, try today’s LIFE365 task, then note one thing you learned or want to ask."
    };
    const dailyToolCard = (title, text, detail) => "<article class=\"chartcard\"><h3>" + escapeHtml(title) + "</h3><p>" + escapeHtml(text) + "</p><p>" + escapeHtml(detail) + "</p></article>";
    const maxRawStream = Math.max(0, ...rawStreams.map((item) => item.value));
    const minRawStream = rawStreams.length ? Math.min(...rawStreams.map((item) => item.value)) : 0;
    const rawStreamSpread = maxRawStream - minRawStream;
    const topStream = rawStreams.find((item) => item.value === maxRawStream);
    const streamBars = boostedStreams.length
      ? `<div class="grid">${boostedStreams.map((item, index) => {
        const barPercent = Math.round((item.total / 130) * 100);
        return `<article class="chartcard"><div class="bar"><div class="barline"><span>${index + 1}. ${escapeHtml(item.label)}</span><b>${item.total}</b></div><div class="track"><div class="fill" style="--v:${barPercent}%;--a:${pal[index % 8]};--b:${pal[(index + 1) % 8]}"></div></div></div></article>`;
      }).join("")}</div>`
      : `<p class="chartcard">No response indicators are available for this section.</p>`;
    const streamBoostNote = hindi
      ? `नियम: सबसे ऊँचे मूल संकेत पर +30, दूसरे पर +20, तीसरे पर +10 और चौथे पर +0 प्रोत्साहन अंक। बराबर मूल संकेत होने पर अंक साझा किए जाते हैं। कुल = मूल उत्तर संकेत + प्रोत्साहन अंक (अधिकतम 130 खोज अंक)। मूल संकेतों में अंतर केवल ${rawStreamSpread} अंक है, इसलिए कोई स्पष्ट विजेता या अंतिम सलाह नहीं है। ये परीक्षा के अंक नहीं हैं।`
      : language === "hing"
        ? `Rule: highest raw signal ko +30, second ko +20, third ko +10, fourth ko +0 boost points. Equal raw scores points share karte hain. Total = raw response signal + boost (maximum 130 exploration points). Original signals mein sirf ${rawStreamSpread} points ka difference hai, isliye clear winner ya final recommendation nahi hai. Yeh exam marks nahi hain.`
        : `Rule: +30 for the highest raw signal, +20 for second, +10 for third, and +0 for fourth. Tied raw scores share the points. Total = raw response signal + boost (maximum 130 exploration points). The original signals are only ${rawStreamSpread} points apart, so there is no clear winner or final recommendation. These are not exam marks.`;
    const areas = [
      section(hindi ? "आपकी खोज का सार" : "Your Discovery Snapshot", hindi ? "आपके पूरे किए गए assessment के उत्तरों से बने exploratory संकेत।" : "Exploratory indicators derived from your completed assessment responses.", `<div class="grid"><div class="chartcard"><h3>${hindi ? "उत्तर पूरे" : "Responses completed"}</h3><p style="font-size:25px;font-weight:900">${score(answerCount)} / ${score(responseTotal)}</p></div><div class="chartcard"><h3>${hindi ? "Mindset संकेत" : "Mindset indicator"}</h3>${gauge(mindset, pal[0])}</div><div class="chartcard"><h3>${hindi ? "Aptitude संकेत" : "Aptitude indicator"}</h3>${gauge(aptitude, pal[1])}</div><div class="chartcard"><h3>${hindi ? "अभी की दिशा" : "Current direction"}</h3><p style="font-size:11px;color:#68748b;margin-bottom:10px">${escapeHtml(summary || (hindi ? "आपके उत्तरों का सार उपलब्ध है।" : "Your answer-based summary is available."))}</p>${boostedStreams.slice(0, 2).map((item, i) => { const pct = Math.round((item.total / 130) * 100); return `<div class="bar" style="margin-top:6px"><div class="barline"><span style="font-size:11px">${escapeHtml(item.label)}</span><b style="font-size:12px">${item.total}</b></div><div class="track" style="height:7px"><div class="fill" style="--v:${pct}%;--a:${pal[i * 2 % 8]};--b:${pal[(i * 2 + 1) % 8]}"></div></div></div>`; }).join("")}</div></div>`),
      section(hindi ? "सीखने और सोचने के संकेत" : "Learning & Thinking Indicators", hindi ? "ये उत्तर-आधारित संकेत हैं, स्थायी क्षमता या diagnosis नहीं।" : "These answer-based indicators are prompts for exploration, not fixed abilities or a diagnosis.", boostedBars(mi, indicatorDescriptions.learningThinking), "indicator-section"),
      section(hindi ? "सीखने की पसंद" : "Learning Preferences", hindi ? "अलग-अलग तरीकों को आज़माएँ; कोई एक तरीका सभी विषयों के लिए तय नहीं होता।" : "Try different approaches; one style does not define how you can learn.", boostedBars(learning, indicatorDescriptions.learningPreferences), "indicator-section"),
      section(hindi ? "रुचि के क्षेत्र" : "Interest Areas", hindi ? "आपके चुने गए उत्तर किन विषयों की खोज का संकेत देते हैं।" : "Areas suggested by your selected assessment responses.", boostedBars(interests, indicatorDescriptions.interestAreas), "indicator-section"),
      section(hindi ? "Career exploration" : "Career Exploration", hindi ? "ये आगे खोजने के विकल्प हैं, नौकरी या सफलता की भविष्यवाणी नहीं।" : "These are directions to explore, not job-fit or success predictions.", careers.length ? `<div class="grid3">${careers.map((career, index) => `<article class="chartcard career"><b>${score(career.match)}<small style="font-size:10px;color:#68748b"> · ${hindi ? "संकेत" : "response indicator"}</small></b><h3>${escapeHtml(hindi ? career.titleHi || career.title : career.title)}</h3><p>${escapeHtml(hindi ? career.reasonHi || career.reason : career.reason)}</p><p>${escapeHtml((hindi ? career.subjectsHi : career.subjects)?.join(" · ") || career.subjects?.join(" · ") || "")}</p></article>`).join("")}</div>` : `<p class="chartcard">${hindi ? "Career suggestions उपलब्ध नहीं हैं।" : "Career suggestions are not available."}</p>`),
      section(hindi ? "विषय और stream की खोज" : "Subject & Stream Exploration", hindi ? "स्कूल में उपलब्ध विषय और प्रवेश नियम counsellor के साथ जाँचें।" : "Check subject availability and current eligibility with your school or counsellor.", streamBars),
      section(hindi ? "आपकी ताकत के संकेत" : "Strengths to Build On", hindi ? "ये आपके उत्तरों से निकले संभावित themes हैं—इन्हें वास्तविक गतिविधियों से परखें।" : "Potential themes from your responses; explore them through real activities.", strengths.length ? `<ul class="chartcard" style="padding-left:34px;list-style:disc">${strengths.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : `<p class="chartcard">${hindi ? "ताकत के संकेत उपलब्ध नहीं हैं।" : "No strength indicators are available."}</p>`),
      section(hindi ? "अगली खोज के अवसर" : "Areas to Explore Next", hindi ? "कम score कमजोरी नहीं है। इन विषयों को अभ्यास और feedback से जाँचें।" : "A lower indicator is not a weakness. Use practice and feedback to explore these topics.", boostedBars(lowerInterests)),
      section(hindi ? "व्यावहारिक गतिविधियाँ" : "Practical Activities", hindi ? "अपनी रुचि को छोटे, कम-जोखिम वाले अभ्यास में बदलें।" : "Turn an interest into a small, low-pressure experiment.", `<div class="grid">${careers.slice(0, 4).map((career, index) => `<article class="chartcard"><h3>${index + 1}. ${escapeHtml(hindi ? career.titleHi || career.title : career.title)}</h3><p>${escapeHtml(hindi ? career.reasonHi || career.reason : career.reason)}</p><div class="callout">${hindi ? "अगला कदम:" : "Try next:"} ${escapeHtml((hindi ? career.learnHi : career.learn)?.join(" · ") || career.learn?.join(" · ") || (hindi ? "एक छोटा project बनाएँ और feedback लें।" : "Complete a small project and ask for feedback."))}</div></article>`).join("")}</div>`),
      section(dailyTools.title, dailyTools.description, "<div class=\"grid\">" + dailyToolCard(dailyTools.guideTitle, dailyTools.guideText, dailyTools.guideDetail) + dailyToolCard(dailyTools.challengeTitle, dailyTools.challengeText, dailyTools.challengeDetail) + "</div><p class=\"callout\">" + escapeHtml(dailyTools.routine) + "</p>"),
      section(hindi ? "Your Growth Roadmap" : "Your Growth Roadmap", hindi ? "Next steps included in your assessment report." : "Next steps included in your assessment report.", (hindi ? report.roadmapHi : report.roadmap)?.length ? "<div class=\"steps\">" + (hindi ? report.roadmapHi : report.roadmap).slice(0, 8).map((step, index) => "<article class=\"step\"><b>STEP " + String(index + 1).padStart(2, "0") + "</b><strong>" + escapeHtml(step) + "</strong></article>").join("") + "</div>" : "<p class=\"chartcard\">A personalised roadmap is not available for this result.</p>"),
      section("Parent & Teacher Guidance", "Use this exploratory report as a starting point for supportive discussion, not as a fixed label or decision.", "<div class=\"grid\"><article class=\"chartcard\"><h3>Discuss together</h3><p>" + escapeHtml(summary || report.disclaimer || "Explore the learner's interests through conversation and real activities.") + "</p></article><article class=\"chartcard\"><h3>A useful next step</h3><p>" + escapeHtml(strengths.slice(0, 3).join(" / ") || "Choose one interest and try a small, practical activity.") + "</p></article></div>"),
    ];
    document.title = `${user.name} — Class 9-12 Stream & Career Discovery`;
    const standardValue = user.classGrade || (assessment.track === "junior" ? "9–10" : "11–12");
    const standard = /^class\s/i.test(standardValue) ? standardValue : `Class ${standardValue}`;
    const identityHeader = document.getElementById("identity-header");
    if (identityHeader) {
      const languageSelect = document.getElementById("lang");
      identityHeader.innerHTML = `<div><span class="identity-label">SCHOOL</span><div class="identity-school">${escapeHtml(user.schoolName || "School details unavailable")}</div></div><div class="identity-actions"><button type="button" id="report-download-action">Download Test Result (PDF)</button><div class="identity-language"><label for="lang">Language</label><div id="report-language-select-slot"></div></div></div><div class="identity-student"><span class="identity-label">STUDENT NAME</span>${escapeHtml(user.name)}<span class="identity-standard">${escapeHtml(standard)}</span></div>`;
      const languageSlot = identityHeader.querySelector("#report-language-select-slot");
      if (languageSelect && languageSlot) languageSlot.append(languageSelect);
      identityHeader.querySelector("#report-download-action")?.addEventListener("click", () => {
        window.parent.postMessage({ type: "brainorax-download-result-pdf" }, window.location.origin);
      });
      identityHeader.style.display = "flex";
    }
    document.querySelector(".hero h1").textContent = hindi ? "आपकी क्षमता और रुचियों की खोज" : language === "hing" ? "Aapki strengths aur interests ki discovery" : "Your Human Potential Report";
    document.querySelector(".eyebrow").textContent = hindi ? "ASSESSMENT उत्तरों पर आधारित रिपोर्ट" : language === "hing" ? "ASSESSMENT ANSWERS SE PERSONALIZED REPORT" : "ASSESSMENT-BASED EXPLORATORY REPORT";
    document.querySelector(".hero p").textContent = hindi ? "यह रिपोर्ट आपके उत्तरों से जुड़े सीखने, रुचि और अगले कदमों के संकेत दिखाती है। यह आपको किसी एक लेबल में सीमित नहीं करती।" : "This report uses your completed assessment response profile to explore learning, interests and practical next steps. It does not define you.";
    const schoolPill = user.schoolName ? `<span class="pill">${hindi ? "विद्यालय:" : "School:"} ${escapeHtml(user.schoolName)}</span>` : "";
    document.querySelector(".pills").innerHTML = `<span class="pill">${escapeHtml(user.classGrade || (assessment.track === "junior" ? "Class 9–10" : "Class 11–12"))}</span><span class="pill">${hindi ? "विद्यार्थी:" : "Student:"} ${escapeHtml(user.name)}</span>${schoolPill}<span class="pill">${hindi ? "पूरा किया:" : "Completed:"} ${escapeHtml(date)}</span><span class="pill">${score(answerCount)} / ${score(responseTotal)} ${hindi ? "उत्तर" : "responses"}</span>`;
    const trialNotice = payload.trialDemo
      ? `<b>BRAINORAX · ${hindi ? "48 घंटे का निःशुल्क स्कूल ट्रायल · डेमो रिपोर्ट" : language === "hing" ? "FREE 48-HOUR SCHOOL TRIAL · TEST DEMO" : "FREE 48-HOUR SCHOOL TRIAL · TEST DEMO"}</b><br>${hindi ? "यह परिणाम आपके संस्थान के free trial के दौरान बनाया गया है। यह आपके चुने गए उत्तरों पर आधारित demo preview है—paid report या अंतिम निर्णय नहीं।" : language === "hing" ? "Yeh result aapke institution ke free trial mein bana hai. Yeh selected answers ka demo preview hai—paid report ya final decision nahi." : "This result was created during your institution’s free trial. It is a demo preview based on your selected answers—not a paid report or a final decision."}<br><br>`
      : "";
    document.querySelector(".notice").innerHTML = `${trialNotice}<b>${hindi ? "महत्वपूर्ण:" : "IMPORTANT:"}</b> ${hindi ? "ये संकेत आपके उत्तरों से बने exploratory indicators हैं, validated psychological test, diagnosis, admission या career success prediction नहीं। Scores पर अकेले महत्वपूर्ण फैसला न लें।" : "Indicators are derived from your selected answers using an exploratory scoring model. They are not a validated psychological test, diagnosis, admission measure or career-success prediction. Do not make major decisions from scores alone."}`;
    document.querySelector(".kpis").innerHTML = `<div class="kpi"><small>${hindi ? "पूरा किए उत्तर" : "Responses answered"}</small><b>${score(answerCount)} / ${score(responseTotal)}</b><small>${hindi ? "आपके assessment से" : "From your assessment"}</small></div><div class="kpi"><small>${hindi ? "रुचि के क्षेत्र" : "Interest areas"}</small><b>${interests.length}</b><small>${hindi ? "उत्तर संकेत" : "Response indicators"}</small></div><div class="kpi"><small>${hindi ? "उपयोगी साधन" : "Useful tools"}</small><b>2</b><small>${hindi ? "Guidebook और LIFE365" : "Guidebook & LIFE365"}</small></div><div class="kpi"><small>${hindi ? "प्रोफ़ाइल स्थिति" : "Profile status"}</small><b>${hindi ? "खोजपरक" : "Exploratory"}</b><small>${hindi ? "कोई fixed label नहीं" : "Not a fixed label"}</small></div>`;
    reportNode.innerHTML = areas.join("");
    document.querySelector("footer").innerHTML = `${hindi ? "खोज का साथी, कोई स्थायी लेबल नहीं।" : "A discovery companion, not a label."}<br>${escapeHtml(hindi ? report.disclaimerHi || report.disclaimer : report.disclaimer || "Exploratory educational guidance only.")}`;
    document.getElementById("live-report-loading")?.remove();
    wrap.style.display = "block";
    if (embedded) {
      window.parent.postMessage({ type: "brainorax-report-rendered" }, window.location.origin);
    } else {
      wrap.style.visibility = "visible";
      const observer = new IntersectionObserver((entries, currentObserver) => entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("on"); currentObserver.unobserve(entry.target); }
      }), { threshold: 0.1 });
      document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    }
    void translateRenderedReport(language);
    notifyParentOfHeight();
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    if (event.data?.type === "brainorax-report-pdf-status") {
      const downloadButton = document.getElementById("report-download-action");
      if (downloadButton) {
        const selectedLanguage = document.getElementById("lang")?.value || "en";
        downloadButton.disabled = Boolean(event.data.pdfLoading);
        downloadButton.textContent = event.data.pdfLoading
          ? selectedLanguage === "hi" ? "PDF तैयार हो रही है…" : selectedLanguage === "hing" ? "PDF taiyar ho rahi hai…" : "Preparing PDF…"
          : selectedLanguage === "hi" ? "परिणाम PDF डाउनलोड करें" : selectedLanguage === "hing" ? "Result PDF download karein" : "Download Test Result (PDF)";
      }
      return;
    }
    if (event.data?.type !== "brainorax-premium-report-data") return;
    const payload = event.data.payload;
    if (payload?.user?.role !== "student" || !["junior", "senior"].includes(payload?.assessment?.track) || !payload?.assessment?.report) {
      const loading = document.getElementById("live-report-loading");
      if (loading) loading.textContent = "This report is available for completed Class 9–12 student assessments.";
      return;
    }
    livePayload = payload;
    if (payload.language) document.getElementById("lang").value = payload.language === "hinglish" ? "hing" : payload.language === "hindi" ? "hi" : "en";
    renderLive(livePayload);
  });
  document.getElementById("lang").addEventListener("change", (event) => {
    const selected = event.currentTarget.value;
    const language = selected === "hing" ? "hinglish" : selected === "hi" ? "hi" : "en";
    if (embedded) window.parent.postMessage({ type: "brainorax-report-language-changed", language }, window.location.origin);
    if (livePayload) renderLive(livePayload);
  });
})();
