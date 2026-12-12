import { AREAS, type AreaSlug } from "@/lib/areas";

export const FINDER_VERIFIED = "December 12, 2026";

export const GOALS = [
  { id: "buy", label: "Buy" },
  { id: "sell", label: "Sell" },
  { id: "both", label: "Both" },
] as const;

export const TIMELINES = [
  { id: "now", label: "Ready now" },
  { id: "1-3", label: "1 to 3 months" },
  { id: "3-6", label: "3 to 6 months" },
  { id: "exploring", label: "Just exploring" },
] as const;

export const FIRST_TIME = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
  { id: "unsure", label: "Not sure" },
] as const;

export const SERVICE = [
  { id: "veteran", label: "Veteran" },
  { id: "active", label: "Active duty" },
  { id: "neither", label: "Neither" },
] as const;

export type Goal = (typeof GOALS)[number]["id"];
export type Timeline = (typeof TIMELINES)[number]["id"];
export type FirstTime = (typeof FIRST_TIME)[number]["id"];
export type ServiceStatus = (typeof SERVICE)[number]["id"];

export type FinderAnswers = {
  goal: Goal;
  area: AreaSlug;
  timeline: Timeline;
  firstTime: FirstTime;
  service: ServiceStatus;
};

export type FinderProgram = {
  id: string;
  name: string;
  summary: string;
  qualifier: "You may qualify";
  officialLabel: string;
  officialUrl: string;
  pagePath: string;
  lastVerified: string;
};

type ProgramDef = FinderProgram & {
  when: (answers: FinderAnswers) => boolean;
};

const ids = <T extends readonly { id: string }[]>(list: T) => new Set(list.map((item) => item.id));

function isGoal(value: string | null): value is Goal {
  return ids(GOALS).has(value || "");
}
function isTimeline(value: string | null): value is Timeline {
  return ids(TIMELINES).has(value || "");
}
function isFirstTime(value: string | null): value is FirstTime {
  return ids(FIRST_TIME).has(value || "");
}
function isService(value: string | null): value is ServiceStatus {
  return ids(SERVICE).has(value || "");
}
function isArea(value: string | null): value is AreaSlug {
  return AREAS.some((area) => area.slug === value);
}

function buying(answers: FinderAnswers) {
  return answers.goal === "buy" || answers.goal === "both";
}
function selling(answers: FinderAnswers) {
  return answers.goal === "sell" || answers.goal === "both";
}
function openToFirstTime(answers: FinderAnswers) {
  return answers.firstTime === "yes" || answers.firstTime === "unsure";
}
function inArea(answers: FinderAnswers, slugs: AreaSlug[]) {
  return slugs.includes(answers.area);
}

const PROGRAMS: ProgramDef[] = [
  {
    id: "va-home-loan",
    name: "VA home loan benefit",
    summary:
      "Veterans and service members may be able to use a VA-backed home loan to buy a home. The VA and a participating lender decide. HomeFront does not make the loan. Financing is through a preferred lender.",
    qualifier: "You may qualify",
    officialLabel: "VA.gov home loans",
    officialUrl: "https://www.va.gov/housing-assistance/home-loans/",
    pagePath: "/incentives/va",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => buying(answers) && (answers.service === "veteran" || answers.service === "active"),
  },
  {
    id: "calvet",
    name: "CalVet home loan",
    summary:
      "CalVet publishes home loan products for veterans buying a home they will live in within California. CalVet decides who fits. This is separate from a federal VA-backed loan.",
    qualifier: "You may qualify",
    officialLabel: "CalVet home loans",
    officialUrl: "https://www.calvet.ca.gov/calvet-programs/home-loans",
    pagePath: "/incentives/calvet",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => buying(answers) && answers.service === "veteran",
  },
  {
    id: "calhfa-myhome",
    name: "CalHFA MyHome assistance",
    summary:
      "CalHFA publishes a statewide assistance program for first-time buyers who will live in the home. A CalHFA-approved lender, not HomeFront, handles the financing review. Read CalHFA’s definition of first-time buyer before you assume you fit.",
    qualifier: "You may qualify",
    officialLabel: "CalHFA MyHome program page",
    officialUrl: "https://www.calhfa.ca.gov/homebuyer/programs/myhome.htm",
    pagePath: "/incentives/first-time-buyer",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => buying(answers) && openToFirstTime(answers),
  },
  {
    id: "sd-county-dpa",
    name: "County of San Diego down payment assistance",
    summary:
      "The County of San Diego publishes down payment and closing-cost assistance for first-time buyers in unincorporated areas and in listed cities, including Vista. Fallbrook and Bonsall are unincorporated. Confirm the current area list on the county page.",
    qualifier: "You may qualify",
    officialLabel: "County of San Diego assistance page",
    officialUrl: "https://www.sandiegocounty.gov/content/sdc/sdhcd/home-buyers-owners/payment-assistance.html",
    pagePath: "/incentives/down-payment-assistance",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => buying(answers) && openToFirstTime(answers) && inArea(answers, ["fallbrook", "bonsall", "vista"]),
  },
  {
    id: "riverside-dpa",
    name: "Riverside County first-time buyer assistance",
    summary:
      "Riverside County Housing & Workforce Solutions publishes first-time buyer down payment programs. Temecula and Murrieta are among the cities named on the county materials. The county decides income rules, location, and whether funds are open.",
    qualifier: "You may qualify",
    officialLabel: "Riverside County down payment assistance",
    officialUrl: "https://rivcohws.org/downpayment-assistance",
    pagePath: "/incentives/down-payment-assistance",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => buying(answers) && openToFirstTime(answers) && inArea(answers, ["temecula", "murrieta"]),
  },
  {
    id: "oceanside-city",
    name: "City of Oceanside homebuyer assistance",
    summary:
      "The City of Oceanside publishes a first-time buyer program and has described it as reopening. You may qualify when the city is accepting applications. Confirm the status on the city page.",
    qualifier: "You may qualify",
    officialLabel: "City of Oceanside homebuyer programs",
    officialUrl: "https://www.ci.oceanside.ca.us/government/housing-neighborhood-services/housing/homebuyer-programs",
    pagePath: "/incentives/down-payment-assistance",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => buying(answers) && openToFirstTime(answers) && answers.area === "oceanside",
  },
  {
    id: "escondido-city",
    name: "City of Escondido first-time buyer program",
    summary:
      "The City of Escondido’s Housing & Neighborhood Services division publishes a first-time buyer program for homes in the city. The city and its participating lenders decide who fits.",
    qualifier: "You may qualify",
    officialLabel: "Escondido Housing & Neighborhood Services",
    officialUrl: "https://escondido.gov/214/Housing-Neighborhood-Services",
    pagePath: "/incentives/down-payment-assistance",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => buying(answers) && openToFirstTime(answers) && answers.area === "escondido",
  },
  {
    id: "seller-credit",
    name: "Seller credit",
    summary:
      "A seller credit is a term in the purchase contract. The seller agrees to credit the buyer when the sale closes. A lender may limit how that credit can be used. It is not a government grant, and it is not cash before closing.",
    qualifier: "You may qualify",
    officialLabel: "CFPB guide to owning a home",
    officialUrl: "https://www.consumerfinance.gov/owning-a-home/",
    pagePath: "/incentives/seller-credits",
    lastVerified: FINDER_VERIFIED,
    when: (answers) => selling(answers),
  },
];

export function matchFinderPrograms(answers: FinderAnswers): FinderProgram[] {
  return PROGRAMS.filter((program) => program.when(answers)).map((program) => ({
    id: program.id,
    name: program.name,
    summary: program.summary,
    qualifier: program.qualifier,
    officialLabel: program.officialLabel,
    officialUrl: program.officialUrl,
    pagePath: program.pagePath,
    lastVerified: program.lastVerified,
  }));
}

export function answersToQuery(answers: FinderAnswers): string {
  const params = new URLSearchParams({
    goal: answers.goal,
    area: answers.area,
    timeline: answers.timeline,
    first: answers.firstTime,
    service: answers.service,
  });
  return params.toString();
}

export function answersFromQuery(search: string): FinderAnswers | null {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const goal = params.get("goal");
  const area = params.get("area");
  const timeline = params.get("timeline");
  const firstTime = params.get("first");
  const service = params.get("service");
  if (!isGoal(goal) || !isArea(area) || !isTimeline(timeline) || !isFirstTime(firstTime) || !isService(service)) {
    return null;
  }
  return { goal, area, timeline, firstTime, service };
}

export function labelFor<T extends readonly { id: string; label: string }[]>(list: T, id: string) {
  return list.find((item) => item.id === id)?.label ?? id;
}
