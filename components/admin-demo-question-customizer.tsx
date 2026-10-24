"use client";

import { useState } from "react";
import styles from "@/app/admin/demo-question-customizer.module.css";

type DemoQuestion = {
  question: string;
  answers: [string, string, string, string];
};

const STARTER_QUESTIONS: DemoQuestion[] = [
  {
    question: "When a difficult task comes up, what do you do first?",
    answers: ["Break it into smaller steps", "Look for a practical example", "Ask someone a clear question", "Compare a few different approaches"],
  },
  {
    question: "Your team has a tight deadline. How do you begin?",
    answers: ["List the tasks and deadlines", "Find the most important task", "Check who is available", "Estimate time before making a plan"],
  },
  {
    question: "You receive feedback that surprises you. What is your first response?",
    answers: ["Listen and ask what could improve", "Think about it before responding", "Share the context behind my choice", "Pick one useful action to try"],
  },
  {
    question: "A new opportunity feels exciting but unfamiliar. What helps you decide?",
    answers: ["Understand what I would learn", "Check how it fits my priorities", "Talk it through with someone", "Try a small first step"],
  },
  {
    question: "What helps you stay focused on a long-term goal?",
    answers: ["A clear routine", "Seeing small progress", "Support from other people", "Room to adjust my approach"],
  },
];

const LETTERS = ["A", "B", "C", "D"] as const;

export function AdminDemoQuestionCustomizer() {
  const [questions, setQuestions] = useState<DemoQuestion[]>(() => STARTER_QUESTIONS.map((item) => ({ ...item, answers: [...item.answers] as DemoQuestion["answers"] })));
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [notice, setNotice] = useState("");

  const current = questions[activeQuestion];

  function updateQuestion(value: string) {
    setQuestions((items) => items.map((item, index) => index === activeQuestion ? { ...item, question: value } : item));
    setNotice("Preview updated. Changes are only in this browser session.");
  }

  function updateAnswer(answerIndex: number, value: string) {
    setQuestions((items) => items.map((item, index) => {
      if (index !== activeQuestion) return item;
      const answers = [...item.answers] as DemoQuestion["answers"];
      answers[answerIndex] = value;
      return { ...item, answers };
    }));
    setNotice("Preview updated. Changes are only in this browser session.");
  }

  function goToQuestion(index: number) {
    setActiveQuestion(Math.max(0, Math.min(4, index)));
    setSelectedAnswer(null);
    setNotice("");
  }

  function resetDemo() {
    setQuestions(STARTER_QUESTIONS.map((item) => ({ ...item, answers: [...item.answers] as DemoQuestion["answers"] })));
    setActiveQuestion(0);
    setSelectedAnswer(null);
    setNotice("Starter questions restored for this session.");
  }

  function nextPreviewQuestion() {
    if (activeQuestion === 4) {
      setActiveQuestion(0);
      setSelectedAnswer(null);
      setNotice("Five-question preview complete. No score or result was generated.");
      return;
    }
    goToQuestion(activeQuestion + 1);
  }

  return (
    <section className={styles.studio} aria-labelledby="demo-studio-title">
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>ADMIN ONLY · LOCAL PREVIEW</p>
          <h2 id="demo-studio-title">Demo Question Studio</h2>
          <p className={styles.intro}>Edit five demo questions and their answer choices, then preview the assessment-style screen on mobile.</p>
        </div>
        <button type="button" className={styles.resetButton} onClick={resetDemo}>Reset starter content</button>
      </header>

      <div className={styles.notice} role="status">
        <span aria-hidden="true">ⓘ</span>
        <p><strong>Preview only.</strong> Nothing is saved, published, scored, or added to the live question bank. Refreshing restores the starter questions.</p>
      </div>

      <div className={styles.mobileTabs} role="tablist" aria-label="Choose editor or preview">
        <button type="button" role="tab" aria-selected={mobileView === "edit"} onClick={() => setMobileView("edit")}>Edit questions</button>
        <button type="button" role="tab" aria-selected={mobileView === "preview"} onClick={() => setMobileView("preview")}>Mobile preview</button>
      </div>

      <div className={styles.workspace}>
        <section className={`${styles.editor} ${mobileView === "preview" ? styles.mobileHidden : ""}`} aria-label="Question editor">
          <div className={styles.panelHeading}>
            <div><p className={styles.eyebrow}>CONTENT</p><h3>Edit question {activeQuestion + 1} of 5</h3></div>
            <span className={styles.sessionTag}>Session only</span>
          </div>

          <nav className={styles.questionPicker} aria-label="Choose question to edit">
            {questions.map((item, index) => (
              <button type="button" key={index} aria-current={activeQuestion === index ? "step" : undefined} onClick={() => goToQuestion(index)}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span>{item.question.trim() || "Untitled question"}</span>
              </button>
            ))}
          </nav>

          <label className={styles.fieldLabel}>
            Question
            <textarea rows={3} maxLength={240} value={current.question} onChange={(event) => updateQuestion(event.target.value)} placeholder="Write a short question" />
            <span className={styles.charCount}>{current.question.length}/240</span>
          </label>

          <fieldset className={styles.answersFieldset}>
            <legend>Answer choices <span>4 options · no correct answer</span></legend>
            {current.answers.map((answer, index) => (
              <label className={styles.answerField} key={LETTERS[index]}>
                <span>{LETTERS[index]}</span>
                <input maxLength={120} value={answer} onChange={(event) => updateAnswer(index, event.target.value)} aria-label={`Answer option ${LETTERS[index]}`} placeholder={`Write answer ${LETTERS[index]}`} />
              </label>
            ))}
          </fieldset>

          {notice ? <p className={styles.editorNotice} role="status">{notice}</p> : null}
        </section>

        <section className={`${styles.previewPanel} ${mobileView === "edit" ? styles.mobileHidden : ""}`} aria-label="Mobile assessment preview">
          <div className={styles.panelHeading}>
            <div><p className={styles.eyebrow}>LIVE PREVIEW</p><h3>Assessment screen</h3></div>
            <span className={styles.deviceTag}>Mobile · 390 px</span>
          </div>

          <div className={styles.phoneStage}>
            <div className={styles.quizScreen}>
              <div className={styles.quizTopline}>
                <span>BRAINORAX · DEMO</span>
                <span>PREVIEW</span>
              </div>
              <div className={styles.quizProgressText}>QUESTION {activeQuestion + 1} OF 5 <span>DEMO</span></div>
              <div className={styles.progressTrack}><span style={{ width: `${((activeQuestion + 1) / 5) * 100}%` }} /></div>
              <div className={styles.questionCard}>{current.question.trim() || "Your question will appear here"}</div>
              <div className={styles.answerGrid}>
                {current.answers.map((answer, index) => (
                  <button type="button" key={LETTERS[index]} className={selectedAnswer === index ? styles.answerSelected : ""} onClick={() => setSelectedAnswer(index)}>
                    <strong>{LETTERS[index]}:</strong><span>{answer.trim() || `Answer choice ${LETTERS[index]}`}</span>
                  </button>
                ))}
              </div>
              <div className={styles.quizFooter}>
                <button type="button" disabled={activeQuestion === 0} onClick={() => goToQuestion(activeQuestion - 1)}>← Back</button>
                <span>{activeQuestion + 1} / 5</span>
                <button type="button" onClick={nextPreviewQuestion}>{activeQuestion === 4 ? "Restart preview" : "Next →"}</button>
              </div>
              <p className={styles.previewDisclaimer}>Demo preview only · answers do not create a result</p>
            </div>
          </div>
          <p className={styles.previewHint}>Select an answer to see its highlight. Navigation only previews the next question; it does not calculate a result.</p>
        </section>
      </div>
    </section>
  );
}
