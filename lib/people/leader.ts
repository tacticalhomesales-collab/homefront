import { BROKER_DISCLOSURE } from "@/lib/compliance";

/** Flip to true only after the California MLO license is active. */
export const MLO_ACTIVE = false;

export const MLO_TITLE = "Mortgage Loan Originator";
export const MLO_NMLS = "2903501";

export const LEADER_MORTGAGE_LINE = "Mortgage services, coming in 2027";

export const LEADER_PARAGRAPHS = [
  "Kienan Wubs is a retired Marine Corps engineer with 16 years of leadership in operations, process improvement, and high-pressure environments, including multiple combat deployments. He brings that same discipline to real estate, where he's helped clients since 2016. Kienan holds a B.A. in Business Administration (Marketing) and an MBA from Cal State San Marcos, and is a licensed California general contractor, so he knows homes from the frame up. He leads HomeFront Realty Group in Fallbrook, serving North San Diego County and Southwest Riverside County.",
];

export const LEADER_FOUNDER_LINE = "Founder & CEO, TheHomeFront.ai";
export const LEADER_MLO_TITLE_LINE = "Licensed Mortgage Loan Originator";
export const LEADER_TEAM_LINE = "Team Lead, HomeFront Realty Group";
export const BROKERED_BY_LINE = "Brokered by Stemmerman Realty Group";

/** Nationwide product. Education and tools, not representation. */
export const NATIONWIDE_EDUCATION_LINE =
  "TheHomeFront.ai is a nationwide home buying and real estate education service.";

/** Local team. Representation stays in California. */
export const REALTY_HOME_LINE = "HomeFront Realty Group is based in Fallbrook, CA.";

export const LEADER_MLO_SENTENCE =
  "He is also a Mortgage Loan Originator, so clients can plan their purchase and financing with one team.";

/** Title lines under his name. The MLO line is omitted until the license is active. */
export function leaderTitleLines(active = MLO_ACTIVE): string[] {
  const lines = [LEADER_FOUNDER_LINE];
  if (active) lines.push(LEADER_MLO_TITLE_LINE);
  lines.push(LEADER_TEAM_LINE);
  return lines;
}

/** Store builds stay off. The demo build turns the preview on. */
export function mloActiveForBuild(demo: boolean): boolean {
  return demo ? true : MLO_ACTIVE;
}

export function leaderMortgageLine(active = MLO_ACTIVE): string {
  if (!active) return LEADER_MORTGAGE_LINE;
  return LEADER_MLO_SENTENCE;
}

/** The standard footer. NMLS stays off this line and only appears under Kienan's card when the license is active. */
export function leaderFooter(active = MLO_ACTIVE): string {
  void active;
  return BROKER_DISCLOSURE;
}
