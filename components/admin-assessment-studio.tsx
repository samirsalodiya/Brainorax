"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth-client";
import {
  copyDemoAssessmentQuestions,
  DEMO_ASSESSMENT_STARTER_QUESTIONS,
  type DemoAssessmentQuestion,
  type DemoLanguage,
} from "@/lib/demo-assessment";
import { Logo } from "@/components/logo";
import styles from "@/components/admin-assessment-studio.module.css";

type StudioResponse = {
  draftQuestions: DemoAssessmentQuestion[];
  publishedQuestions: DemoAssessmentQuestion[] | null;
  updatedAt: string | null;
  publishedAt: string | null;
};

type MobileView = "edit" | "preview";
const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function validForSave(questions: DemoAssessmentQuestion[]) {
  return questions.length === 5 && questions.every((item) =>
    item.question.en.trim() && item.question.hinglish.trim() && item.options.length === 4 &&
    item.options.every((option) => option.text.en.trim() && option.text.hinglish.trim()),
  );
}

export function AdminAssessmentStudio({ adminName }: { adminName: string }) {
  const router = useRouter();
  const [questions, setQuestions] = useState(() => copyDemoAssessmentQuestions(DEMO_ASSESSMENT_STARTER_QUESTIONS));
  const [publishedQuestions, setPublishedQuestions] = useState<DemoAssessmentQuestion[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [editLanguage, setEditLanguage] = useState<DemoLanguage>("en");
  const [previewLanguage, setPreviewLanguage] = useState<DemoLanguage>("en");
  const [previewVersion, setPreviewVersion] = useState<"draft" | "published">("draft");
  const [mobileView, setMobileView] = useState<MobileView>("edit");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    api<StudioResponse>("/api/admin/demo-assessment")
      .then((data) => {
        if (!active) return;
        if (data.draftQuestions?.length === 5) setQuestions(copyDemoAssessmentQuestions(data.draftQuestions));
        setPublishedQuestions(data.publishedQuestions?.length === 5 ? copyDemoAssessmentQuestions(data.publishedQuestions) : null);
        setPublishedAt(data.publishedAt);
        setUpdatedAt(data.updatedAt);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load the demo questions.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const current = questions[activeIndex];
  const previewQuestions = previewVersion === "published" && publishedQuestions ? publishedQuestions : questions;
  const previewQuestion = previewQuestions[activeIndex];

  function updateQuestion(language: DemoLanguage, value: string) {
    setQuestions((items) => items.map((item, index) => index === activeIndex
      ? { ...item, question: { ...item.question, [language]: value } }
      : item));
    setDirty(true);
    setNotice("");
  }

  function updateOption(optionIndex: number, language: DemoLanguage, value: string) {
    setQuestions((items) => items.map((item, index) => {
      if (index !== activeIndex) return item;
      const options = item.options.map((option, currentOption) => currentOption === optionIndex
        ? { ...option, text: { ...option.text, [language]: value } }
        : option) as DemoAssessmentQuestion["options"];
      return { ...item, options };
    }));
    setDirty(true);
    setNotice("");
  }

  function moveQuestion(direction: -1 | 1) {
    const targetIndex = activeIndex + direction;
    if (targetIndex < 0 || targetIndex >= questions.length) return;
    setQuestions((items) => {
      const moved = [...items];
      [moved[activeIndex], moved[targetIndex]] = [moved[targetIndex], moved[activeIndex]];
      return moved.map((item, index) => ({ ...item, id: `demo-q${index + 1}` }));
    });
    setActiveIndex(targetIndex);
    setSelectedOption(null);
    setDirty(true);
    setNotice("");
  }

  function chooseQuestion(index: number) {
    setActiveIndex(index);
    setSelectedOption(null);
  }

  async function save(action: "save_draft" | "publish_demo") {
    setError("");
    setNotice("");
    if (!validForSave(questions)) {
      setError("Please fill in all English and Hinglish question and answer fields before saving.");
      return;
    }
    if (action === "publish_demo" && !window.confirm("Publish this as the current demo version? This only updates the demo preview; live student assessment questions and scoring will not change.")) return;

    setSaving(true);
    try {
      const response = await api<StudioResponse & { ok: boolean }>("/api/admin/demo-assessment", {
        method: "PUT",
        body: JSON.stringify({ action, questions, confirmPublish: action === "publish_demo" }),
      });
      setQuestions(copyDemoAssessmentQuestions(response.draftQuestions));
      setPublishedQuestions(response.publishedQuestions?.length === 5 ? copyDemoAssessmentQuestions(response.publishedQuestions) : null);
      setUpdatedAt(response.updatedAt);
      setPublishedAt(response.publishedAt);
      setDirty(false);
      setNotice(action === "publish_demo" ? "Demo version published. Live student assessments were not changed." : "Draft saved to Supabase. Live student assessments were not changed.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the demo questions.");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
  }

  function stepPreview(direction: -1 | 1) {
    setSelectedOption(null);
    if (direction === 1 && activeIndex === questions.length - 1) {
      setNotice("Five-question demo completed. No score or result was created.");
      setActiveIndex(0);
      return;
    }
    setActiveIndex(Math.max(0, Math.min(questions.length - 1, activeIndex + direction)));
  }

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link href="/admin" aria-label="Return to admin dashboard"><Logo size="sm" /></Link>
        <div className={styles.topbarActions}>
          <span>ADMIN · {adminName}</span>
          <Link href="/admin" className={styles.backLink}>← Admin dashboard</Link>
          <button type="button" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className={styles.pageBody}>
        <div className={styles.pageHeading}>
          <div>
            <p className={styles.eyebrow}>ADMIN ONLY · DEMO CONTENT</p>
            <h1>Assessment Question Studio</h1>
            <p>Edit five bilingual questions and preview them in the same dark, pointed-card assessment style used by Brainorax.</p>
          </div>
          <div className={styles.statusStack}>
            <span className={`${styles.statusPill} ${dirty ? styles.statusUnsaved : styles.statusSaved}`}>{dirty ? "Unsaved changes" : "Draft saved"}</span>
            {updatedAt ? <small>Saved {new Date(updatedAt).toLocaleString()}</small> : <small>Not saved yet</small>}
            {publishedAt ? <small>Demo version published {new Date(publishedAt).toLocaleString()}</small> : <small>No published demo version</small>}
          </div>
        </div>

        <div className={styles.safetyNotice}>
          <span aria-hidden="true">🔒</span>
          <p><strong>Preview-first and separate from the live test.</strong> Drafts and the published demo are stored in their own Supabase table. Neither action changes student assessment questions, answer scoring, or results.</p>
        </div>

        {error ? <p className={styles.errorMessage} role="alert">{error}</p> : null}
        {notice ? <p className={styles.successMessage} role="status">{notice}</p> : null}

        <div className={styles.mobileTabs} role="tablist" aria-label="Assessment editor view">
          <button type="button" role="tab" aria-selected={mobileView === "edit"} onClick={() => setMobileView("edit")}>Edit questions</button>
          <button type="button" role="tab" aria-selected={mobileView === "preview"} onClick={() => setMobileView("preview")}>Assessment preview</button>
        </div>

        <div className={styles.studioGrid}>
          <section className={`${styles.editorPanel} ${mobileView === "preview" ? styles.mobileHidden : ""}`} aria-label="Question editor">
            <div className={styles.panelTitle}>
              <div><p className={styles.eyebrow}>QUESTION DATA</p><h2>Edit 5 demo questions</h2></div>
              <div className={styles.languageTabs} aria-label="Edit language">
                <button type="button" aria-pressed={editLanguage === "en"} onClick={() => setEditLanguage("en")}>English</button>
                <button type="button" aria-pressed={editLanguage === "hinglish"} onClick={() => setEditLanguage("hinglish")}>Hinglish</button>
              </div>
            </div>

            <div className={styles.questionPicker} aria-label="Question order">
              {questions.map((question, index) => (
                <button type="button" key={question.id} aria-current={activeIndex === index ? "step" : undefined} onClick={() => chooseQuestion(index)}>
                  <span>Q{index + 1}</span><span>{question.question[editLanguage].trim() || "Question text needed"}</span>
                </button>
              ))}
            </div>

            <div className={styles.editToolbar}>
              <h3>Question {activeIndex + 1} <span>of 5</span></h3>
              <div>
                <button type="button" disabled={activeIndex === 0} onClick={() => moveQuestion(-1)} aria-label="Move question up">↑ Move up</button>
                <button type="button" disabled={activeIndex === 4} onClick={() => moveQuestion(1)} aria-label="Move question down">↓ Move down</button>
              </div>
            </div>

            <label className={styles.fieldLabel}>
              Question · {editLanguage === "en" ? "English" : "Hinglish"}
              <textarea rows={3} maxLength={240} value={current.question[editLanguage]} onChange={(event) => updateQuestion(editLanguage, event.target.value)} placeholder="Type the question" />
              <span>{current.question[editLanguage].length}/240</span>
            </label>

            <fieldset className={styles.optionFields}>
              <legend>Answer choices <small>Four options · no correct answer or scoring</small></legend>
              {current.options.map((option, index) => (
                <label key={option.id}>
                  <b>{OPTION_LETTERS[index]}</b>
                  <input maxLength={120} value={option.text[editLanguage]} onChange={(event) => updateOption(index, editLanguage, event.target.value)} placeholder={`Answer ${OPTION_LETTERS[index]} · ${editLanguage}`} aria-label={`Answer ${OPTION_LETTERS[index]} in ${editLanguage}`} />
                </label>
              ))}
            </fieldset>

            <div className={styles.saveActions}>
              <button type="button" className={styles.saveButton} onClick={() => save("save_draft")} disabled={saving || loading || !dirty}>{saving ? "Saving…" : "Save draft"}</button>
              <button type="button" className={styles.publishButton} onClick={() => save("publish_demo")} disabled={saving || loading}>{saving ? "Saving…" : "Publish demo version"}</button>
            </div>
            <p className={styles.saveHelp}>Publishing saves a separate demo snapshot for presentation. It never updates the live student question bank.</p>
          </section>

          <section className={`${styles.previewPanel} ${mobileView === "edit" ? styles.mobileHidden : ""}`} aria-label="Assessment screen preview">
            <div className={styles.panelTitle}>
              <div><p className={styles.eyebrow}>LIVE PREVIEW</p><h2>Assessment screen</h2></div>
              <div className={styles.previewTools}>
                <div className={styles.previewVersions} aria-label="Preview version">
                  <button type="button" aria-pressed={previewVersion === "draft"} onClick={() => setPreviewVersion("draft")}>Draft</button>
                  <button type="button" aria-pressed={previewVersion === "published"} disabled={!publishedQuestions} onClick={() => setPreviewVersion("published")}>Published</button>
                </div>
                <span className={styles.deviceLabel}>Mobile · 390 px</span>
              </div>
            </div>
            <div className={styles.previewStage}>
              <div className={styles.assessmentCard}>
                <div className={styles.assessmentBrand}><span>BRAINORAX · DEMO</span><span>PREVIEW ONLY</span></div>
                <div className={styles.questionMeta}>
                  <strong>QUESTION {activeIndex + 1} OF 5</strong>
                  <label><span className={styles.visuallyHidden}>Preview language</span><select value={previewLanguage} onChange={(event) => setPreviewLanguage(event.target.value as DemoLanguage)}><option value="en">EN English</option><option value="hinglish">EN Hinglish</option></select></label>
                </div>
                <div className={styles.progressTrack}><span style={{ width: `${((activeIndex + 1) / 5) * 100}%` }} /></div>
                <div className={styles.questionHex}><div><p>{previewQuestion.question[previewLanguage] || "Your question appears here"}</p></div></div>
                <div className={styles.answerGrid}>
                  {previewQuestion.options.map((option, index) => (
                    <button key={option.id} type="button" className={selectedOption === option.id ? styles.selectedAnswer : ""} onClick={() => setSelectedOption(option.id)}>
                      <b>{OPTION_LETTERS[index]}:</b><span>{option.text[previewLanguage] || `Answer ${OPTION_LETTERS[index]}`}</span>
                    </button>
                  ))}
                </div>
                <div className={styles.previewControls}>
                  <button type="button" onClick={() => stepPreview(-1)} disabled={activeIndex === 0}>← Back</button>
                  <span>{activeIndex + 1} / 5</span>
                  <button type="button" onClick={() => stepPreview(1)}>{activeIndex === 4 ? "Finish demo" : "Next question →"}</button>
                </div>
                <p className={styles.noResultNote}>Demo only · no answers are saved · no result is generated</p>
              </div>
            </div>
            <p className={styles.previewHelp}>Try both languages and each question. Answer selection only changes the highlight; Back and Next only navigate the preview.</p>
          </section>
        </div>

        {loading ? <div className={styles.loadingOverlay} role="status">Loading saved demo questions…</div> : null}
      </div>
    </main>
  );
}
