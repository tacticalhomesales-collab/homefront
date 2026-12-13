import { MORTGAGE_LATER_LINE, VA_LINE } from "@/lib/compliance";

export type ProgramAnswers = {
  veteran: boolean;
  california: boolean;
  firstHome: boolean;
};

export type HousingProgram = {
  id: string;
  name: string;
  summary: string;
  officialUrl: string;
  lastChecked: string;
};

export const PROGRAMS_LAST_CHECKED = "2026-12-01";

const PROGRAMS: Array<HousingProgram & { matches: (answers: ProgramAnswers) => boolean }> = [
  {
    id: "va-home-loan",
    name: "VA home loan",
    summary: `You may qualify. ${VA_LINE} Financing is through a preferred lender. ${MORTGAGE_LATER_LINE}`,
    officialUrl: "https://www.va.gov/housing-assistance/home-loans/",
    lastChecked: PROGRAMS_LAST_CHECKED,
    matches: (answers) => answers.veteran,
  },
  {
    id: "calhfa",
    name: "CalHFA",
    summary: "You may qualify. A local agent can explain which official California pages fit your plans.",
    officialUrl: "https://www.calhfa.ca.gov/",
    lastChecked: PROGRAMS_LAST_CHECKED,
    matches: (answers) => answers.california,
  },
  {
    id: "local-agent",
    name: "Local agent follow-up",
    summary: "You may qualify for local options a HomeFront agent can walk through with you. This list does not decide eligibility.",
    officialUrl: "https://www.thehomefront.ai/contact",
    lastChecked: PROGRAMS_LAST_CHECKED,
    matches: (answers) => answers.firstHome || answers.california || answers.veteran,
  },
];

export function programsYouMayQualifyFor(answers: ProgramAnswers): HousingProgram[] {
  return PROGRAMS.filter((program) => program.matches(answers)).map(({ matches: _matches, ...program }) => program);
}
