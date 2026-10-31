import type { JobSeekerProfile } from "./types";

const FOCUS_AREAS = [
  {
    id: "roles",
    title: "Explore target roles",
    description: "Compare role titles, day-to-day responsibilities, entry requirements, and official vacancies before choosing what to pursue.",
    action: "Write down two role titles and compare one current official vacancy for each.",
    resources: ["G01", "G02"],
  },
  {
    id: "evidence",
    title: "Build resume and interview evidence",
    description: "Turn genuine projects, study, volunteering, or work examples into clear evidence you can use in a resume and interview.",
    action: "Draft one truthful example: situation, your action, and the result or learning.",
    resources: ["G03", "G06"],
  },
  {
    id: "routine",
    title: "Create a steady job-search routine",
    description: "Keep applications organized, check vacancies through reliable sources, and set a manageable follow-up rhythm.",
    action: "Choose one suitable vacancy, record its official source, and set your next follow-up date.",
    resources: ["G04", "G05", "G09"],
  },
] as const;

export function getJobSeekerFocusAreas(profile: JobSeekerProfile) {
  if (profile.focusAreas?.length) return profile.focusAreas;
  return FOCUS_AREAS.map(({ resources, ...area }) => ({
    ...area,
    evidenceCount: resources.reduce(
      (sum, resourceId) => sum + (profile.priorities.find((priority) => priority.resourceId === resourceId)?.evidenceCount || 0),
      0,
    ),
  }));
}
