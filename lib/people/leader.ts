/** Flip to true only after the California MLO license is active. */
export const MLO_ACTIVE = false;

export const MLO_TITLE = "Mortgage Loan Originator";
export const MLO_NMLS = "2903501";

export const LEADER_MORTGAGE_LINE = "Mortgage services, coming in 2027";

export const LEADER_PARAGRAPHS = [
  "Kienan Wubs is a retired Marine Corps engineer with 16 years of leadership in operations, process improvement, and high-pressure environments, including two combat deployments. He brings that same discipline to real estate, where he's helped clients since 2016. Kienan holds a B.A. in Business Administration (Marketing) and an MBA from Cal State San Marcos, and is a licensed California general contractor, so he knows homes from the frame up. He leads HomeFront Realty Group in Fallbrook, serving North San Diego County and Southwest Riverside County.",
];

/** Store builds stay off. The demo build turns the preview on. */
export function mloActiveForBuild(demo: boolean): boolean {
  return demo ? true : MLO_ACTIVE;
}

export function leaderMortgageLine(active = MLO_ACTIVE): string {
  if (!active) return LEADER_MORTGAGE_LINE;
  return `${MLO_TITLE} · NMLS #${MLO_NMLS}`;
}
