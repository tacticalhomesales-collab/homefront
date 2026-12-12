/** Flip to true only after the California MLO license is active. */
export const MLO_ACTIVE = false;

export const MLO_TITLE = "Mortgage Loan Originator";
export const MLO_NMLS = "2903501";

export const LEADER_MORTGAGE_LINE = "Mortgage services, coming in 2027";

export const LEADER_PARAGRAPHS = [
  "Kienan Wubs is team lead at HomeFront Realty Group, brokered by Stemmerman Realty Group. He is a California Realtor, DRE #02044387. He lives in Fallbrook and works with buyers and sellers in North San Diego County and Southwest Riverside County.",
  "He served in the U.S. Marine Corps from 2008 to 2024 and retired as a Gunnery Sergeant. Those 16 years were as a combat and operational engineer, including two deployments. He also worked as a recruiter and as a sales instructor.",
  "He has worked in real estate since 2016 and is a licensed California general contractor. He earned an MBA and a B.A. in Business Administration, with a focus on marketing, from California State University San Marcos.",
];

/** Store builds stay off. The demo build turns the preview on. */
export function mloActiveForBuild(demo: boolean): boolean {
  return demo ? true : MLO_ACTIVE;
}

export function leaderMortgageLine(active = MLO_ACTIVE): string {
  if (!active) return LEADER_MORTGAGE_LINE;
  return `${MLO_TITLE} · NMLS #${MLO_NMLS}`;
}
