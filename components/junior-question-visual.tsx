import { JUNIOR_QUESTION_VISUALS } from "@/lib/junior-question-visuals";
import { SENIOR_QUESTION_VISUALS } from "@/lib/senior-question-visuals";
import { GRADUATE_QUESTION_VISUALS } from "@/lib/graduate-question-visuals";
import styles from "./junior-question-visual.module.css";

type VisualData = {
  title: string;
  description: string;
  icons: readonly [string, string, string];
  scene: string;
  person: "boy" | "girl";
};

const palettes = [
  ["#b8eaff", "#effcff", "#a8e29a", "#86d17e"], ["#ffe0b2", "#fff4dc", "#d9c5a4", "#c4a982"],
  ["#baf3e0", "#effff8", "#8dd477", "#70c362"], ["#c9d8ff", "#f3edff", "#b2d8a3", "#8dc77c"],
  ["#aeeeff", "#e9fbff", "#9dde8f", "#80cb74"], ["#d5d1ff", "#f5f0ff", "#c0dca1", "#9ccb82"],
  ["#ffd4e2", "#fff0f5", "#b1d891", "#90c875"], ["#c8e5ff", "#f3f9ff", "#a8d98e", "#89c875"],
  ["#c6f3d2", "#f2fff2", "#9bdc85", "#78c96e"], ["#d4e6ff", "#f4f8ff", "#c3d9ee", "#a6c7df"],
  ["#ffdfb5", "#fff8e7", "#acd88f", "#8fc879"], ["#e0d7ff", "#faf5ff", "#c3dfaa", "#9fce88"],
  ["#ffd9ca", "#fff1e8", "#a8d990", "#84c878"], ["#c6f0ff", "#f1fcff", "#acd891", "#8bc775"],
  ["#d8ddff", "#f3f1ff", "#b0d497", "#8ec477"], ["#c5e6ff", "#f2f9ff", "#d4dea0", "#b4ca7f"],
  ["#bcecff", "#effbff", "#a0d992", "#7fca79"], ["#bff3df", "#f1fff8", "#90d77e", "#75c868"],
  ["#cde3ff", "#f5f9ff", "#b6dba4", "#91c982"], ["#d4d7ff", "#f6f4ff", "#abd997", "#87c879"],
] as const;

const outdoorScenes = new Set([
  "school-garden", "school-water", "nature-walk", "neighborhood-street", "garden-watering",
]);

function Environment({ scene, colors }: { scene: string; colors: readonly string[] }) {
  const outside = outdoorScenes.has(scene);
  return (
    <>
      <defs>
        <linearGradient id="junior-sky" x2="0" y2="1">
          <stop stopColor={colors[0]} /><stop offset="1" stopColor={colors[1]} />
        </linearGradient>
        <linearGradient id="junior-ground" x2="0" y2="1">
          <stop stopColor={colors[2]} /><stop offset="1" stopColor={colors[3]} />
        </linearGradient>
      </defs>
      <rect width="900" height="390" fill="url(#junior-sky)" />
      {outside ? (
        <>
          <circle cx="760" cy="72" r="34" fill="#fff0a8" />
          <g className={styles.cloud} fill="#fff" opacity=".86">
            <ellipse cx="155" cy="80" rx="54" ry="19" /><circle cx="132" cy="68" r="22" />
            <circle cx="170" cy="64" r="26" /><circle cx="196" cy="77" r="17" />
          </g>
          {scene === "neighborhood-street" ? (
            <>
              <path d="M0 250h900v90H0z" fill="#aeb5c1" />
              <path d="M0 305h900" stroke="#fff" strokeWidth="6" strokeDasharray="40 25" />
              <path d="M70 255V120l90-58 90 58v135zM650 255V142l73-46 73 46v113z" fill="#fff5e7" />
              <path d="M55 125l105-70 105 70zM635 146l88-60 89 60z" fill="#f18b66" />
            </>
          ) : (
            <>
              <path d="M0 270Q210 235 430 272T900 260V390H0Z" fill="url(#junior-ground)" />
              {scene === "nature-walk" ? <path d="M0 296q250-65 490 12t410-5v87H0z" fill="#70c56c" opacity=".7" /> : null}
              <g fill="#55b979">
                <circle cx="104" cy="202" r="52" /><circle cx="140" cy="212" r="34" />
                <circle cx="802" cy="204" r="49" /><circle cx="764" cy="218" r="30" />
              </g>
              <g fill="#936344"><rect x="98" y="218" width="16" height="85" rx="7" /><rect x="795" y="218" width="15" height="85" rx="7" /></g>
            </>
          )}
        </>
      ) : (
        <>
          <path d="M0 278H900V390H0Z" fill="url(#junior-ground)" />
          <path d="M0 275H900" stroke="#fff" strokeWidth="8" opacity=".8" />
          {scene === "class-library" ? (
            <>
              <rect x="55" y="54" width="790" height="180" rx="8" fill="#936a4a" />
              <path d="M55 120h790M55 184h790" stroke="#e7c99f" strokeWidth="9" />
              <g fill="#f6ad67">
                <rect x="82" y="67" width="26" height="47" /><rect x="118" y="77" width="24" height="37" />
                <rect x="151" y="62" width="29" height="52" /><rect x="202" y="130" width="27" height="48" />
                <rect x="238" y="139" width="25" height="39" /><rect x="693" y="68" width="25" height="46" />
                <rect x="730" y="61" width="28" height="53" />
              </g>
            </>
          ) : scene === "event-hall" ? (
            <>
              <path d="M0 220h900v65H0Z" fill="#7357a5" />
              <path d="M65 65v135M835 65v135" stroke="#e994ad" strokeWidth="12" />
              <path d="M65 65q385 105 770 0" fill="none" stroke="#ffcc72" strokeWidth="8" />
              <g fill="#ffcc72"><path d="M200 94l25 35h-50z" /><path d="M350 115l25 35h-50z" /><path d="M500 115l25 35h-50z" /><path d="M650 94l25 35h-50z" /></g>
            </>
          ) : scene === "community-help" ? (
            <>
              <rect y="72" width="900" height="150" fill="#fff3df" />
              <path d="M0 221h900" stroke="#fff" strokeWidth="12" />
              <circle cx="130" cy="125" r="36" fill="#72b991" /><circle cx="780" cy="135" r="42" fill="#85c998" />
            </>
          ) : scene === "home-reuse" || scene === "study-corner" || scene === "design-table" ? (
            <>
              <rect x="78" y="48" width="210" height="126" rx="8" fill="#b8e6f2" stroke="#fff" strokeWidth="10" />
              <path d="M183 48v126M78 112h210" stroke="#fff" strokeWidth="8" />
              <path d="M610 236v-88h175v88" fill="#b98f6a" /><path d="M594 148h205" stroke="#8e6548" strokeWidth="12" strokeLinecap="round" />
            </>
          ) : scene === "notice-board" ? (
            <>
              <rect x="72" y="55" width="225" height="120" rx="10" fill="#fff9ec" stroke="#fff" strokeWidth="10" />
              <path d="M185 55v120M72 115h225" stroke="#fff" strokeWidth="8" />
              <rect x="560" y="65" width="230" height="105" rx="8" fill="#31586b" />
              <path d="M585 95h145M585 116h110M585 137h128" stroke="#c9f4ff" strokeWidth="6" strokeLinecap="round" />
            </>
          ) : (
            <>
              <rect x="72" y="55" width="225" height="120" rx="10" fill="#fff9ec" stroke="#fff" strokeWidth="10" />
              <path d="M185 55v120M72 115h225" stroke="#fff" strokeWidth="8" />
              <rect x="560" y="65" width="230" height="105" rx="8" fill="#31586b" />
              <path d="M585 95h145M585 116h110M585 137h128" stroke="#c9f4ff" strokeWidth="6" strokeLinecap="round" />
              {(scene === "science-lab" || scene === "experiment-table") ? <path d="M110 245h680" stroke="#9d7657" strokeWidth="17" strokeLinecap="round" /> : null}
            </>
          )}
        </>
      )}
    </>
  );
}

export function AssessmentQuestionVisual({ questionId }: { questionId: string }) {
  const visual = (questionId.startsWith("COL_M")
    ? GRADUATE_QUESTION_VISUALS[questionId as keyof typeof GRADUATE_QUESTION_VISUALS]
    : questionId.startsWith("sq")
      ? SENIOR_QUESTION_VISUALS[questionId as keyof typeof SENIOR_QUESTION_VISUALS]
      : JUNIOR_QUESTION_VISUALS[questionId as keyof typeof JUNIOR_QUESTION_VISUALS]) as VisualData | undefined;
  if (!visual) return null;
  const questionNumber = Number(questionId.replace(/\D/g, "")) || 1;
  const colors = palettes[(questionNumber - 1) % palettes.length];
  const shirt = visual.person === "girl" ? "#e66b91" : "#7157df";

  return (
    <figure className={styles.visual} role="img" aria-label={visual.description}>
      <svg className={styles.art} viewBox="0 0 900 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <Environment scene={visual.scene} colors={colors} />
        <g className={styles.props} fontFamily="'Apple Color Emoji','Segoe UI Emoji',sans-serif">
          <circle cx="292" cy="244" r="48" fill="#fff" opacity=".94" />
          <text x="292" y="260" textAnchor="middle" fontSize="49">{visual.icons[0]}</text>
          <circle cx="610" cy="238" r="48" fill="#fff" opacity=".94" />
          <text x="610" y="254" textAnchor="middle" fontSize="49">{visual.icons[1]}</text>
          <g className={styles.spark} fontSize="42" textAnchor="middle"><text x="710" y="132">{visual.icons[2]}</text></g>
        </g>
        {visual.scene === "school-water" || visual.scene === "garden-watering" ? (
          <g className={styles.drops} fill="#20bde4"><path d="M351 178c-9 12-9 18 0 21 9-3 9-9 0-21z" /><path d="M351 178c-9 12-9 18 0 21 9-3 9-9 0-21z" /></g>
        ) : null}
        <g className={styles.student}>
          <ellipse cx="457" cy="359" rx="48" ry="9" fill="#34415f" opacity=".2" />
          <path d="M432 293q25-17 51 0l10 52h-72z" fill={shirt} />
          <path d="M438 340l-6 31h16l10-30M466 340l7 31h16l-12-31" fill="#34415f" stroke="#34415f" strokeWidth="8" strokeLinecap="round" />
          <circle cx="457" cy="266" r="24" fill="#d99a70" />
          {visual.person === "girl" ? (
            <path d="M431 266q0-32 26-31 28 1 26 31l-8 20-7-10-1-27q-15 12-36 9l-1 30-8 8z" fill="#27334a" />
          ) : (
            <path d="M433 264q1-27 25-27 26 1 24 27-11-12-24-12-10 10-25 7z" fill="#27334a" />
          )}
          <circle cx="449" cy="267" r="2.4" fill="#26334b" /><circle cx="466" cy="267" r="2.4" fill="#26334b" />
          <path d="M451 278q6 5 12 0" fill="none" stroke="#9e594b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M435 300l-25 18" stroke="#d99a70" strokeWidth="10" strokeLinecap="round" />
          <g className={styles.waveArm}><path d="M480 299l27-30" stroke="#d99a70" strokeWidth="10" strokeLinecap="round" /><circle cx="509" cy="266" r="7" fill="#d99a70" /></g>
        </g>
      </svg>
      <span className={styles.sceneLabel}><i />{visual.title}</span>
      <figcaption className={styles.caption}>{visual.description}</figcaption>
    </figure>
  );
}
