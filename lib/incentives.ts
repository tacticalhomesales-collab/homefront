import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";
import { FINDER_VERIFIED } from "@/lib/finder/programs";

export type IncentiveSlug = "va" | "calvet" | "first-time-buyer" | "down-payment-assistance" | "seller-credits";

export type Incentive = {
  slug: IncentiveSlug;
  path: string;
  navLabel: string;
  title: string;
  h1: string;
  description: string;
  lede: string;
  officialLabel: string;
  officialUrl: string;
  sections: { heading: string; body: string }[];
  faqs: { question: string; answer: string }[];
  lastVerified: string;
};

export const INCENTIVES: Incentive[] = [
  {
    slug: "va",
    path: "/incentives/va",
    navLabel: "VA basics",
    title: "VA home loan basics | HomeFront",
    h1: "VA home loan basics",
    description:
      "An educational look at VA-backed home loans for buyers in North San Diego County and Southwest Riverside County. HomeFront does not make the loan.",
    lede:
      "You may qualify to use a VA home loan benefit if your service meets the VA’s rules. This page explains the idea. It does not decide eligibility, and it is not a loan offer.",
    officialLabel: "VA.gov home loans",
    officialUrl: "https://www.va.gov/housing-assistance/home-loans/",
    lastVerified: FINDER_VERIFIED,
    sections: [
      {
        heading: "What it is",
        body: "A VA-backed loan is financing from a participating lender, with the VA standing behind part of the loan. HomeFront Realty Group helps you find and buy the house. Financing is through a preferred lender, not through HomeFront or Kienan Wubs.",
      },
      {
        heading: "Who should read the official rules",
        body: "Veterans, active-duty service members, and some surviving spouses may fit. The VA publishes the service rules and how to request a Certificate of Eligibility. A lender still reviews credit, income, and the property.",
      },
      {
        heading: "Using the benefit again",
        body: "Many eligible buyers can use the benefit more than once. Entitlement rules decide that. The VA and the lender make the call, not a real estate agent.",
      },
    ],
    faqs: [
      {
        question: "Does HomeFront approve VA loans?",
        answer: "No. You may qualify. The VA and a participating lender decide. HomeFront does not issue an approval or a denial.",
      },
      {
        question: "Can I start with a house search before a lender conversation?",
        answer: "Yes. Many people look and talk with a preferred lender in the same stretch of time. The house and the financing are separate steps.",
      },
      {
        question: "Where does HomeFront work?",
        answer: "California only: North San Diego County and Southwest Riverside County, including areas near Camp Pendleton. If you are headed out of state, we will connect you with a trusted agent where you are going.",
      },
    ],
  },
  {
    slug: "calvet",
    path: "/incentives/calvet",
    navLabel: "CalVet",
    title: "CalVet home loan basics | HomeFront",
    h1: "CalVet home loan basics",
    description:
      "Educational notes on CalVet home loans for veterans buying in California. CalVet decides eligibility. HomeFront does not make the loan.",
    lede:
      "CalVet is California’s veteran home loan program. You may qualify if you are a veteran buying a home you will live in. CalVet’s own page is the rulebook.",
    officialLabel: "CalVet home loans",
    officialUrl: "https://www.calvet.ca.gov/calvet-programs/home-loans",
    lastVerified: FINDER_VERIFIED,
    sections: [
      {
        heading: "How it differs from a VA-backed loan",
        body: "A VA-backed loan comes from a private lender with a VA guaranty. A CalVet loan is a state program. Some veterans look at both. Neither one is originated by HomeFront.",
      },
      {
        heading: "What to read next",
        body: "CalVet publishes who can apply, which property types it considers, and how to start an application. Read that page rather than a summary from a friend. Rules change.",
      },
    ],
    faqs: [
      {
        question: "I am active duty and have not been discharged. Should this list include me?",
        answer:
          "The program finder shows CalVet for veterans, because CalVet’s public rules talk about service and discharge conditions. If you are still on active duty, start with the VA home loan page and ask CalVet directly before you count on this program.",
      },
      {
        question: "Is this available outside California?",
        answer: "CalVet loans are for homes in California. HomeFront does not represent clients outside California.",
      },
    ],
  },
  {
    slug: "first-time-buyer",
    path: "/incentives/first-time-buyer",
    navLabel: "First-time buyer",
    title: "First-time buyer programs | HomeFront",
    h1: "First-time buyer programs",
    description:
      "Educational notes on California first-time buyer programs, including CalHFA. No loan terms are quoted here.",
    lede:
      "Several California programs use a first-time buyer test. You may qualify if you fit the agency’s definition and the home will be your primary residence. The agency, not HomeFront, decides.",
    officialLabel: "CalHFA MyHome program page",
    officialUrl: "https://www.calhfa.ca.gov/homebuyer/programs/myhome.htm",
    lastVerified: FINDER_VERIFIED,
    sections: [
      {
        heading: "CalHFA",
        body: "CalHFA publishes statewide programs, including MyHome assistance, for buyers who meet its first-time buyer definition and income rules. CalHFA works through approved lenders. HomeFront is not that lender.",
      },
      {
        heading: "What “first-time” usually means",
        body: "Agencies publish their own definition. It is often about whether you have owned a home you lived in during a recent period, and there are exceptions. Read the definition on the program page. Do not guess from a headline.",
      },
    ],
    faqs: [
      {
        question: "I owned a home years ago. Am I out?",
        answer: "Not automatically. The program’s definition controls. Mark “not sure” in the finder and then read the official page.",
      },
      {
        question: "Will this page tell me what I can borrow?",
        answer: "No. This is educational. A lender reviews income, credit, and the property. HomeFront does not quote loan terms.",
      },
    ],
  },
  {
    slug: "down-payment-assistance",
    path: "/incentives/down-payment-assistance",
    navLabel: "Down payment assistance",
    title: "Down payment assistance | HomeFront",
    h1: "Down payment assistance",
    description:
      "How county and city down payment assistance differs in San Diego County and Riverside County. Educational only.",
    lede:
      "Down payment assistance is help toward the cash due at closing, published by a county, a city, or a state agency. You may qualify only if that program’s location, income, and buyer rules fit. This page does not list amounts.",
    officialLabel: "CalHFA homebuyer programs",
    officialUrl: "https://www.calhfa.ca.gov/homebuyer/programs/index.htm",
    lastVerified: FINDER_VERIFIED,
    sections: [
      {
        heading: "San Diego County",
        body: "The County of San Diego publishes assistance for first-time buyers in unincorporated areas and in cities it lists. Vista is on recent county materials. Fallbrook and Bonsall are unincorporated communities. Oceanside and Escondido run their own city pages and are not the same list.",
      },
      {
        heading: "Riverside County",
        body: "Riverside County Housing & Workforce Solutions publishes first-time buyer programs. Temecula and Murrieta appear in the county’s location materials. Funds and rules change. Confirm on the county site.",
      },
      {
        heading: "City pages",
        body: "Oceanside has described its first-time buyer program as reopening. Escondido publishes a city program through Housing & Neighborhood Services. Use those official pages for status.",
      },
    ],
    faqs: [
      {
        question: "Does every city in North County use the county program?",
        answer: "No. The county page names unincorporated areas and specific cities. If your city is not on that list, check the city housing department.",
      },
      {
        question: "Can HomeFront reserve the funds?",
        answer: "No. The agency or its participating lender handles applications. We can help you buy the house while you ask the right office.",
      },
    ],
  },
  {
    slug: "seller-credits",
    path: "/incentives/seller-credits",
    navLabel: "Seller credits",
    title: "Seller credits explained | HomeFront",
    h1: "Seller credits",
    description:
      "What a seller credit is in a California purchase contract, without amounts or loan terms.",
    lede:
      "You may qualify to offer a seller credit, or to ask for one, if both sides agree and the lender’s rules allow it. A credit is a contract term. It is not a grant and not cash before closing.",
    officialLabel: "CFPB guide to owning a home",
    officialUrl: "https://www.consumerfinance.gov/owning-a-home/",
    lastVerified: FINDER_VERIFIED,
    sections: [
      {
        heading: "What it is",
        body: "In the purchase contract, the seller can agree to credit the buyer at closing. People use that structure for closing costs or other items the contract names. The credit has to be allowed by the contract and by the lender involved in the sale.",
      },
      {
        heading: "What this page will not do",
        body: "It will not tell you how large a credit to offer. That depends on the house, the negotiations, and the lender’s rules. HomeFront will not put a figure on this page.",
      },
    ],
    faqs: [
      {
        question: "Is a seller credit the same as a price cut?",
        answer: "No. A price change and a credit are different contract terms. They can show up differently to a lender and on the closing statement. Your agent can walk through the structure without turning it into a promise.",
      },
      {
        question: "If I am only selling, why is this here?",
        answer: "Sellers are sometimes asked for a credit. Buyers sometimes ask. Knowing the term exists helps you read an offer. It is not a program you enroll in.",
      },
    ],
  },
];

export function incentiveBySlug(slug: string): Incentive | undefined {
  return INCENTIVES.find((item) => item.slug === slug);
}

export function incentiveMetadata(slug: IncentiveSlug): Metadata {
  const item = incentiveBySlug(slug);
  if (!item) throw new Error(`Unknown incentive: ${slug}`);
  return pageMeta({ title: item.title, description: item.description, path: item.path });
}
