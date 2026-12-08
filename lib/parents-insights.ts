import type { ParentsProfile } from "@/lib/types";

export type ParentReflectionFocus = {
  moduleId: string;
  moduleTitle: string;
  themeId: string;
  themeLabel: string;
  responses: number;
};

const nextSteps: Record<string, string> = {
  PA1: "Roz ek baar poochhein: ‘Tumhe abhi meri taraf se sunna, idea ya practical help—kya chahiye?’ Jawab ke baad pehle sunne par dhyan dein.",
  PA2: "Bachche ke saath ek phone ya online-safety rule milkar chunein. Use ek hafte try karein, phir dekhein ki rule fair aur useful laga ya nahi.",
  PA3: "Padhai ke liye is hafte ek manageable goal chunein. Mushkil kaam ko chhote steps mein baantein aur effort ko notice karein.",
  PA4: "Jab bachcha upset ya unsure ho, advice se pehle feeling ko naam dein: ‘Yeh mushkil lag raha hai. Tum chahte ho main sunu ya help karun?’",
  PA5: "Bachche ke ek interest ko final career decision banaye bina explore karein—chhota project, visit, ya kisi jaankaar se baat.",
  PA6: "Agale do hafton ke liye ek family goal chunein jo time aur budget mein fit ho. Kaun kya karega aur kab review karenge, pehle tay kar lein.",
};

export function getParentReflectionFocus(profile: ParentsProfile, limit = 3): ParentReflectionFocus[] {
  return profile.modules.flatMap((module) => module.themes.map((theme) => ({
    moduleId: module.id,
    moduleTitle: module.title,
    themeId: theme.id,
    themeLabel: theme.label,
    responses: theme.answered,
  }))).filter((theme) => theme.responses > 0)
    .sort((a, b) => b.responses - a.responses)
    .slice(0, limit);
}

export function getParentNextStep(moduleId: string): string {
  return nextSteps[moduleId] || "Ek chhota family step milkar chunein, use try karein, aur baad mein baat karein ki kya helpful raha.";
}

export function getParentModuleName(moduleId: string): string {
  const names: Record<string, string> = {
    PA1: "Baat-cheet aur connection",
    PA2: "Mobile aur online safety",
    PA3: "Padhai aur learning support",
    PA4: "Confidence aur feelings",
    PA5: "Interests aur future options",
    PA6: "Family planning aur follow-through",
  };
  return names[moduleId] || "Family support";
}
