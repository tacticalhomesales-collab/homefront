import { VA_LINE } from "@/lib/compliance";

/**
 * Educational quiz. Replace this module with a lender pre-qualification flow
 * when MLO_ACTIVE is true and CHOSEN_LENDER_ID is set.
 */
export const ELIGIBILITY_FLOW_ID = "education-2026";

/** Stays empty until a lender is chosen. */
export const CHOSEN_LENDER_ID: string | null = null;

export const LOAN_PATHS = ["purchase", "refinance", "va", "fha", "first_time", "reverse"] as const;
export type LoanPath = (typeof LOAN_PATHS)[number];

export type EligibilityAnswers = {
  paths: LoanPath[];
  veteran: boolean;
  age62: boolean;
  primaryResidence: boolean;
  meaningfulEquity: boolean;
};

export type Fit = {
  id: LoanPath;
  name: string;
  because: string;
};

const FITS: Record<LoanPath, Omit<Fit, "id"> & { matches: (answers: EligibilityAnswers) => boolean }> = {
  purchase: {
    name: "Purchase",
    because: "You may be a fit if you plan to buy a home.",
    matches: (answers) => answers.paths.includes("purchase"),
  },
  refinance: {
    name: "Refinance",
    because: "You may be a fit if you already own the home and want to look at a new financing arrangement. A preferred lender explains it.",
    matches: (answers) => answers.paths.includes("refinance"),
  },
  va: {
    name: "VA home loan",
    because: `You may be a fit. ${VA_LINE} Financing is through a preferred lender.`,
    matches: (answers) => answers.paths.includes("va") && answers.veteran,
  },
  fha: {
    name: "FHA",
    because: "You may be a fit for this federal program when the home will be your primary residence. Official rules decide. This note does not.",
    matches: (answers) => answers.paths.includes("fha") && answers.primaryResidence,
  },
  first_time: {
    name: "First-time buyer",
    because: "You may be a fit for first-time buyer programs. This list does not decide eligibility.",
    matches: (answers) => answers.paths.includes("first_time"),
  },
  reverse: {
    name: "Reverse mortgage (HECM)",
    because: "You may be a fit. A reverse mortgage, including HECM, is for homeowners 62 or older, on a primary residence, with meaningful equity.",
    matches: (answers) => answers.paths.includes("reverse") && answers.age62 && answers.primaryResidence && answers.meaningfulEquity,
  },
};

export function educationQuizStillShown(mloActive: boolean, lenderId: string | null = CHOSEN_LENDER_ID): boolean {
  return !(mloActive && lenderId);
}

export function fitsFor(answers: EligibilityAnswers): Fit[] {
  return LOAN_PATHS.filter((id) => FITS[id].matches(answers)).map((id) => ({
    id,
    name: FITS[id].name,
    because: FITS[id].because,
  }));
}

export const FIT_FOLLOW_UP = "A licensed loan officer will follow up.";
