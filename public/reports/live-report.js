(() => {
  const embedded = new URLSearchParams(window.location.search).get("embedded") === "1";
  const wrap = document.querySelector(".wrap");
  const reportNode = document.getElementById("report");
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const score = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  let livePayload = null;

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

  const section = (title, description, body) => `<section class="section reveal"><div class="sh"><div><h2>${escapeHtml(title)}</h2><p class="sub">${escapeHtml(description)}</p></div></div>${body}</section>`;
  const bars = (entries) => entries.length
    ? `<div class="grid">${entries.map(([label, value], index) => `<div class="chartcard">${bar(escapeHtml(label), score(value), index)}</div>`).join("")}</div>`
    : `<p class="chartcard">No response indicators are available for this section.</p>`;

  // Rank entries by value and apply +30/+15/+5/+0 bonus; show total on bar
  const boostedBars = (entries) => {
    if (!entries.length) return `<p class="chartcard">No response indicators are available for this section.</p>`;
    const bonusMap = [30, 15, 5, 0];
    const ranked = [...entries]
      .map(([lbl, val]) => ({ lbl, raw: score(val) }))
      .sort((a, b) => b.raw - a.raw);
    return `<div class="grid">${ranked.map((item, rank) => {
      const bonus = bonusMap[Math.min(rank, bonusMap.length - 1)];
      const total = item.raw + bonus;
      const pct = Math.round((total / 130) * 100);
      return `<article class="chartcard"><div class="bar"><div class="barline"><span>${escapeHtml(item.lbl)}</span><b>${total}</b></div><div class="track"><div class="fill" style="--v:${pct}%;--a:${pal[rank % 8]};--b:${pal[(rank + 1) % 8]}"></div></div></div></article>`;
    }).join("")}</div>`;
  };

  function renderLive(payload) {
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
    ]);
    const mi = (report.miScores || []).map((item) => [hindi ? item.labelHi || item.label : item.label, item.value]);
    const learning = (report.learningStyle || []).map((item) => [hindi ? item.labelHi || item.label : item.label, item.value]);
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
    const roadmap = hindi ? report.roadmapHi || report.roadmap || [] : report.roadmap || [];
    const mindset = score(report.mindsetScore);
    const aptitude = score(report.aptitudeScore);
    const summary = hindi ? report.summaryHi || report.summary : report.summary;
    const lowerInterests = [...interests].sort((a, b) => Number(a[1]) - Number(b[1])).slice(0, 3);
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
      section(hindi ? "सीखने और सोचने के संकेत" : "Learning & Thinking Indicators", hindi ? "ये उत्तर-आधारित संकेत हैं, स्थायी क्षमता या diagnosis नहीं।" : "These answer-based indicators are prompts for exploration, not fixed abilities or a diagnosis.", boostedBars(mi)),
      section(hindi ? "सीखने की पसंद" : "Learning Preferences", hindi ? "अलग-अलग तरीकों को आज़माएँ; कोई एक तरीका सभी विषयों के लिए तय नहीं होता।" : "Try different approaches; one style does not define how you can learn.", boostedBars(learning)),
      section(hindi ? "रुचि के क्षेत्र" : "Interest Areas", hindi ? "आपके चुने गए उत्तर किन विषयों की खोज का संकेत देते हैं।" : "Areas suggested by your selected assessment responses.", boostedBars(interests)),
      section(hindi ? "Career exploration" : "Career Exploration", hindi ? "ये आगे खोजने के विकल्प हैं, नौकरी या सफलता की भविष्यवाणी नहीं।" : "These are directions to explore, not job-fit or success predictions.", careers.length ? `<div class="grid3">${careers.map((career, index) => `<article class="chartcard career"><b>${score(career.match)}<small style="font-size:10px;color:#68748b"> · ${hindi ? "संकेत" : "response indicator"}</small></b><h3>${escapeHtml(hindi ? career.titleHi || career.title : career.title)}</h3><p>${escapeHtml(hindi ? career.reasonHi || career.reason : career.reason)}</p><p>${escapeHtml((hindi ? career.subjectsHi : career.subjects)?.join(" · ") || career.subjects?.join(" · ") || "")}</p></article>`).join("")}</div>` : `<p class="chartcard">${hindi ? "Career suggestions उपलब्ध नहीं हैं।" : "Career suggestions are not available."}</p>`),
      section(hindi ? "विषय और stream की खोज" : "Subject & Stream Exploration", hindi ? "स्कूल में उपलब्ध विषय और प्रवेश नियम counsellor के साथ जाँचें।" : "Check subject availability and current eligibility with your school or counsellor.", streamBars),
      section(hindi ? "आपकी ताकत के संकेत" : "Strengths to Build On", hindi ? "ये आपके उत्तरों से निकले संभावित themes हैं—इन्हें वास्तविक गतिविधियों से परखें।" : "Potential themes from your responses; explore them through real activities.", strengths.length ? `<ul class="chartcard" style="padding-left:34px;list-style:disc">${strengths.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : `<p class="chartcard">${hindi ? "ताकत के संकेत उपलब्ध नहीं हैं।" : "No strength indicators are available."}</p>`),
      section(hindi ? "अगली खोज के अवसर" : "Areas to Explore Next", hindi ? "कम score कमजोरी नहीं है। इन विषयों को अभ्यास और feedback से जाँचें।" : "A lower indicator is not a weakness. Use practice and feedback to explore these topics.", boostedBars(lowerInterests)),
      section(hindi ? "व्यावहारिक गतिविधियाँ" : "Practical Activities", hindi ? "अपनी रुचि को छोटे, कम-जोखिम वाले अभ्यास में बदलें।" : "Turn an interest into a small, low-pressure experiment.", `<div class="grid">${careers.slice(0, 4).map((career, index) => `<article class="chartcard"><h3>${index + 1}. ${escapeHtml(hindi ? career.titleHi || career.title : career.title)}</h3><p>${escapeHtml(hindi ? career.reasonHi || career.reason : career.reason)}</p><div class="callout">${hindi ? "अगला कदम:" : "Try next:"} ${escapeHtml((hindi ? career.learnHi : career.learn)?.join(" · ") || career.learn?.join(" · ") || (hindi ? "एक छोटा project बनाएँ और feedback लें।" : "Complete a small project and ask for feedback."))}</div></article>`).join("")}</div>`),
      section(hindi ? "आपकी आगे की योजना" : "Your Next-Step Roadmap", hindi ? "आपकी report से जुड़े अगले कदम; अपनी समय-सारणी के अनुसार बदलें।" : "Next steps connected to your report; adapt them to your schedule.", roadmap.length ? `<ol class="steps">${roadmap.map((item, index) => `<li class="step"><b>${index < 3 ? ["30 DAYS", "90 DAYS", "180 DAYS"][index] : "NEXT STEP"}</b><p>${escapeHtml(item)}</p></li>`).join("")}</ol>` : `<div class="grid"><article class="chartcard"><b>30 DAYS</b><p>${hindi ? "दो रुचि क्षेत्रों पर छोटे प्रयोग करें।" : "Try small activities in two interest areas."}</p></article><article class="chartcard"><b>90 DAYS</b><p>${hindi ? "एक project पूरा कर feedback लें।" : "Complete a project and ask for feedback."}</p></article><article class="chartcard"><b>180 DAYS</b><p>${hindi ? "विषय विकल्प और eligibility जाँचें।" : "Check subject options and eligibility."}</p></article><article class="chartcard"><b>365 DAYS</b><p>${hindi ? "अपने अनुभव देखकर अगला लक्ष्य तय करें।" : "Review your experience and set a next goal."}</p></article></div>`),
      section(hindi ? "परिवार और शिक्षक के लिए" : "For Parents & Teachers", hindi ? "बिना दबाव के चर्चा करें और छात्र को विकल्प खोजने दें।" : "Discuss without pressure and help the learner explore options.", `<div class="grid"><article class="chartcard"><h3>${hindi ? "परिवार" : "Family"}</h3><p>${hindi ? "पूछें कि किस गतिविधि में रुचि आई और क्यों। तुलना से बचें।" : "Ask which activities felt engaging and why. Avoid comparisons."}</p></article><article class="chartcard"><h3>${hindi ? "शिक्षक" : "Teachers"}</h3><p>${hindi ? "वास्तविक काम पर feedback दें और विषयों की पात्रता जाँचने में मदद करें।" : "Give feedback on real work and help verify subject eligibility."}</p></article></div>`),
    ];
    document.title = `${user.name} — Class 9-12 Stream & Career Discovery`;
    const standardValue = user.classGrade || (assessment.track === "junior" ? "9–10" : "11–12");
    const standard = /^class\s/i.test(standardValue) ? standardValue : `Class ${standardValue}`;
    const identityHeader = document.getElementById("identity-header");
    if (identityHeader) {
      identityHeader.innerHTML = `<div><span class="identity-label">SCHOOL</span><div class="identity-school">${escapeHtml(user.schoolName || "School details unavailable")}</div></div><div class="identity-student"><span class="identity-label">STUDENT NAME</span>${escapeHtml(user.name)}<span class="identity-standard">${escapeHtml(standard)}</span></div>`;
      identityHeader.style.display = "flex";
    }
    document.querySelector(".hero h1").textContent = hindi ? "आपकी क्षमता और रुचियों की खोज" : language === "hing" ? "Aapki strengths aur interests ki discovery" : "Your Human Potential Report";
    document.querySelector(".eyebrow").textContent = hindi ? "ASSESSMENT उत्तरों पर आधारित रिपोर्ट" : language === "hing" ? "ASSESSMENT ANSWERS SE PERSONALIZED REPORT" : "ASSESSMENT-BASED EXPLORATORY REPORT";
    document.querySelector(".hero p").textContent = hindi ? "यह रिपोर्ट आपके उत्तरों से जुड़े सीखने, रुचि और अगले कदमों के संकेत दिखाती है। यह आपको किसी एक लेबल में सीमित नहीं करती।" : "This report uses your completed assessment response profile to explore learning, interests and practical next steps. It does not define you.";
    const schoolPill = user.schoolName ? `<span class="pill">${hindi ? "विद्यालय:" : "School:"} ${escapeHtml(user.schoolName)}</span>` : "";
    document.querySelector(".pills").innerHTML = `<span class="pill">${escapeHtml(user.classGrade || (assessment.track === "junior" ? "Class 9–10" : "Class 11–12"))}</span><span class="pill">${hindi ? "विद्यार्थी:" : "Student:"} ${escapeHtml(user.name)}</span>${schoolPill}<span class="pill">${hindi ? "पूरा किया:" : "Completed:"} ${escapeHtml(date)}</span><span class="pill">${score(answerCount)} / ${score(responseTotal)} ${hindi ? "उत्तर" : "responses"}</span>`;
    document.querySelector(".notice").innerHTML = `<b>${hindi ? "महत्वपूर्ण:" : "IMPORTANT:"}</b> ${hindi ? "ये संकेत आपके उत्तरों से बने exploratory indicators हैं, validated psychological test, diagnosis, admission या career success prediction नहीं। Scores पर अकेले महत्वपूर्ण फैसला न लें।" : "Indicators are derived from your selected answers using an exploratory scoring model. They are not a validated psychological test, diagnosis, admission measure or career-success prediction. Do not make major decisions from scores alone."}`;
    document.querySelector(".kpis").innerHTML = `<div class="kpi"><small>${hindi ? "पूरा किए उत्तर" : "Responses answered"}</small><b>${score(answerCount)} / ${score(responseTotal)}</b><small>${hindi ? "आपके assessment से" : "From your assessment"}</small></div><div class="kpi"><small>${hindi ? "रुचि के क्षेत्र" : "Interest areas"}</small><b>${interests.length}</b><small>${hindi ? "उत्तर संकेत" : "Response indicators"}</small></div><div class="kpi"><small>${hindi ? "अगले कदम" : "Next steps"}</small><b>${roadmap.length || 4}</b><small>${hindi ? "लचीली योजना" : "Flexible plan"}</small></div><div class="kpi"><small>${hindi ? "प्रोफ़ाइल स्थिति" : "Profile status"}</small><b>${hindi ? "खोजपरक" : "Exploratory"}</b><small>${hindi ? "कोई fixed label नहीं" : "Not a fixed label"}</small></div>`;
    reportNode.innerHTML = areas.join("");
    document.querySelector("footer").innerHTML = `${hindi ? "खोज का साथी, कोई स्थायी लेबल नहीं।" : "A discovery companion, not a label."}<br>${escapeHtml(hindi ? report.disclaimerHi || report.disclaimer : report.disclaimer || "Exploratory educational guidance only.")}`;
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("on"));
    document.getElementById("live-report-loading")?.remove();
    wrap.style.display = "block";
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin || event.data?.type !== "brainorax-premium-report-data") return;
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
  document.getElementById("lang").addEventListener("change", () => { if (livePayload) renderLive(livePayload); });
})();
