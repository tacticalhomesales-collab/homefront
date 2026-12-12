import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";

export type AreaSlug = "fallbrook" | "oceanside" | "temecula" | "vista" | "bonsall" | "murrieta" | "escondido";

export type AreaFaq = { question: string; answer: string };

export type Area = {
  slug: AreaSlug;
  name: string;
  county: "San Diego County" | "Riverside County";
  path: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  buying: string;
  selling: string;
  quirks: { title: string; body: string }[];
  faqs?: AreaFaq[];
};

export const AREAS: Area[] = [
  {
    slug: "fallbrook",
    name: "Fallbrook",
    county: "San Diego County",
    path: "/real-estate/fallbrook",
    title: "Fallbrook Realtor & Real Estate Agent | HomeFront",
    h1: "Fallbrook Realtor: Buy or Sell a Home in Fallbrook",
    description:
      "Buying or preparing to sell a home in Fallbrook, CA? Work with HomeFront's veteran-led team for local guidance, including homes on septic systems and wells.",
    intro:
      "HomeFront’s veteran-led team works with Fallbrook buyers and sellers, from in-town homes to larger lots toward De Luz and Bonsall.",
    buying: "Compare the lot, the water and septic setup, the condition, and the offer terms before you write.",
    selling: "A local price opinion, which repairs are worth doing, and a listing plan. We do not quote a result on this page.",
    quirks: [
      {
        title: "Septic and wells",
        body: "Many homes outside the town center are on a private well and a septic system. Ask for the well report, a septic inspection, and the permit history before you treat a listing photo as the whole story.",
      },
      {
        title: "Wind and defensible space",
        body: "Inland hills get Santa Ana winds. Brush clearance and defensible space are part of owning a home on those lots. Ask what the fire district expects for that parcel.",
      },
    ],
    faqs: [
      {
        question: "How do I know if a Fallbrook home is on septic?",
        answer:
          "Ask for the permit file and a septic inspection. In-town homes are more likely to be on sewer. Lots toward De Luz and the rural edges are often on septic and a well.",
      },
    ],
  },
  {
    slug: "oceanside",
    name: "Oceanside",
    county: "San Diego County",
    path: "/real-estate/oceanside",
    title: "Oceanside Realtor & Real Estate Agent | HomeFront",
    h1: "Oceanside Realtor: Buy or Sell in Oceanside, CA",
    description:
      "HomeFront's veteran-led real estate team helps buyers and sellers in Oceanside, CA, including military households planning a move near Camp Pendleton.",
    intro:
      "HomeFront helps Oceanside buyers, sellers, and households moving for Camp Pendleton, whether the drive is to the base or toward the coast.",
    buying: "Compare the neighborhood, the base commute, any HOA rules, and the offer terms.",
    selling: "Comparable sales, repair choices, and a practical listing timeline.",
    quirks: [
      {
        title: "Coast, downtown, and the base",
        body: "A home near the pier, one downtown, and one inland toward Camp Pendleton can be very different drives. Look at the actual route at the time of day you would use it.",
      },
      {
        title: "HOAs",
        body: "Some communities have an association. Ask for the rules, the budget, and any special assessment before you write.",
      },
    ],
  },
  {
    slug: "temecula",
    name: "Temecula",
    county: "Riverside County",
    path: "/real-estate/temecula",
    title: "Temecula Real Estate Agent & Realtor | HomeFront",
    h1: "Temecula Real Estate Agent for Buyers and Sellers",
    description:
      "Buying or selling a home in Temecula, CA? Work with HomeFront's veteran-led team for local guidance, including Mello-Roos and hillside defensible space.",
    intro:
      "HomeFront’s veteran-led team helps buyers and sellers with Temecula real estate. Old Town is the historic center, and I-15 is the main commute. A local agent can talk through the property before you decide on a next step.",
    buying: "Compare the home, the location, any Mello-Roos tax, and the offer terms before you write.",
    selling: "Prepare the home, set a price from comparable sales, and plan the listing.",
    quirks: [
      {
        title: "Mello-Roos",
        body: "Some neighborhoods, especially newer ones, sit in a Community Facilities District. That special tax shows up on the property tax bill, separate from the base tax. Ask for the tax bill and the district name before you write an offer.",
      },
      {
        title: "Wind and defensible space",
        body: "Hillside lots can take strong wind. Where brush is close to the house, defensible space is a maintenance item, not a slogan. Ask what clearance the parcel needs.",
      },
    ],
    faqs: [
      {
        question: "How do I start working with a local agent in Temecula?",
        answer:
          "Text or call for a no-obligation conversation. Tell the agent whether you are buying or selling, and they will explain what working together looks like before you sign anything.",
      },
      {
        question: "What happens when I buy a home?",
        answer:
          "You look at homes, including Temecula new homes and homes someone already owns, and decide whether to write an offer. If an offer is accepted, inspections and escrow come next, and you close when the contract terms are met. Your agent walks you through each step.",
      },
      {
        question: "What happens when I sell a home?",
        answer:
          "A listing agent helps you prepare the home, set a price from comparable sales, and market the listing. You review the offers that come in and choose whether to accept one.",
      },
      {
        question: "Do I have to decide on the first call?",
        answer:
          "No. A consultation is a conversation about buying or selling. You can ask questions and take time before you decide whether to work with an agent.",
      },
    ],
  },
  {
    slug: "vista",
    name: "Vista",
    county: "San Diego County",
    path: "/real-estate/vista",
    title: "Vista Realtor & Real Estate Agent | HomeFront",
    h1: "Vista Realtor: Buy or Sell a Home in Vista",
    description:
      "Buying or selling in Vista, CA? HomeFront's veteran-led team helps with in-town homes, newer tracts, and HOA communities.",
    intro:
      "Vista sits between Oceanside and the inland valleys. HomeFront works with buyers and sellers on older in-town homes and newer tracts.",
    buying: "Compare age of the house, any HOA, commute toward Camp Pendleton or the coast, and offer terms.",
    selling: "Repair choices, comparable sales, and a listing timeline that matches your move.",
    quirks: [
      {
        title: "Older streets and newer tracts",
        body: "In-town blocks and newer planned communities do not share the same HOA or permit pattern. Ask which one the address is in, and read the rules if an association exists.",
      },
      {
        title: "County assistance area",
        body: "The County of San Diego has listed Vista among cities in its down payment assistance materials. That is not a promise you qualify. Confirm the current list on the county page, or use the program finder.",
      },
    ],
  },
  {
    slug: "bonsall",
    name: "Bonsall",
    county: "San Diego County",
    path: "/real-estate/bonsall",
    title: "Bonsall Realtor & Real Estate Agent | HomeFront",
    h1: "Bonsall Realtor: Buy or Sell a Home in Bonsall",
    description:
      "Buying or selling in Bonsall, CA? HomeFront helps with rural lots, including septic, wells, wind, and defensible space.",
    intro:
      "Bonsall is an unincorporated community between Fallbrook and Oceanside. Lots are often larger than a typical tract, and the property systems matter as much as the floor plan.",
    buying: "Ask about septic, well, zoning, and brush clearance before you compare offer terms.",
    selling: "Buyers will ask about the well, the septic, and permits. Gathering those records early makes the listing easier to explain.",
    quirks: [
      {
        title: "Septic and wells",
        body: "Private wells and septic systems are common. A buyer should see the inspection reports and the permit history, not only the listing remarks.",
      },
      {
        title: "Wind and defensible space",
        body: "Open lots take wind, and brush can sit close to the house. Defensible space is a real maintenance task. Ask what the fire authority expects for that parcel.",
      },
      {
        title: "Animal zoning",
        body: "Some parcels allow horses or other animals under the zoning. That is a land-use question. Confirm the zoning and any setbacks on the parcel, not from a neighbor’s setup.",
      },
    ],
  },
  {
    slug: "murrieta",
    name: "Murrieta",
    county: "Riverside County",
    path: "/real-estate/murrieta",
    title: "Murrieta Realtor & Real Estate Agent | HomeFront",
    h1: "Murrieta Realtor: Buy or Sell a Home in Murrieta",
    description:
      "Buying or selling in Murrieta, CA? HomeFront's veteran-led team covers Southwest Riverside County, including Mello-Roos communities.",
    intro:
      "Murrieta is in Southwest Riverside County, with drives shaped by I-15 and I-215. HomeFront helps buyers and sellers read the property, the tax bill, and the contract.",
    buying: "Read the tax bill for Mello-Roos, compare HOA rules, and look at offer terms before you write.",
    selling: "Prepare the home, price it from comparable sales, and disclose what you know about special taxes and repairs.",
    quirks: [
      {
        title: "Mello-Roos",
        body: "Many newer Murrieta communities are in a Community Facilities District. The special tax is on the property tax bill. Ask for the bill and the district name. Two similar houses on different streets can carry different special taxes.",
      },
      {
        title: "Wind and defensible space",
        body: "Exposed lots and edges near brush take wind. Defensible space matters where vegetation is close to the structure. Ask about the clearance for that specific lot.",
      },
    ],
  },
  {
    slug: "escondido",
    name: "Escondido",
    county: "San Diego County",
    path: "/real-estate/escondido",
    title: "Escondido Realtor & Real Estate Agent | HomeFront",
    h1: "Escondido Realtor: Buy or Sell a Home in Escondido",
    description:
      "Buying or selling in Escondido, CA? HomeFront helps with valley homes and hill lots, including septic on some rural edges.",
    intro:
      "Escondido runs from the valley floor into surrounding hills. HomeFront works with buyers and sellers on in-town houses and on lots at the edges.",
    buying: "Compare sewer versus septic, hillside access, and offer terms. The city’s own housing page is separate from the county list.",
    selling: "Repair choices, comparable sales, and a clear story about permits and systems.",
    quirks: [
      {
        title: "Septic on some edges",
        body: "Most in-town homes are on sewer. Some rural-edge parcels use septic. Ask which one serves the address, and get the inspection if it is septic.",
      },
      {
        title: "Wind and defensible space",
        body: "Hill lots can be windy, and brush clearance matters where the house meets open slope. Ask what maintenance the parcel needs.",
      },
      {
        title: "City programs",
        body: "Escondido publishes its own first-time buyer information through Housing & Neighborhood Services. It is not the same list as the County of San Diego program. The program finder points to the city page.",
      },
    ],
  },
];

export function areaBySlug(slug: AreaSlug): Area {
  const area = AREAS.find((item) => item.slug === slug);
  if (!area) throw new Error(`Unknown area: ${slug}`);
  return area;
}

export function areaMetadata(slug: AreaSlug): Metadata {
  const area = areaBySlug(slug);
  return pageMeta({ title: area.title, description: area.description, path: area.path });
}
