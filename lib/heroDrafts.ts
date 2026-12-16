import { HOME_SUBTEXT, HOME_TRUST } from "./homeIntro";

export type HeroDraftId = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";

export type HeroDraft = {
	id: HeroDraftId;
	headline: string;
	subtext: string;
	trust: string;
	image: string;
	alt: string;
	/** License page or the existing repo file. Not rendered. */
	source: string;
	layout: "bleed" | "split" | "center" | "lux-light" | "lux-dark";
	/** CSS object-position for a full-screen crop. */
	focus?: string;
};

export const HERO_DRAFTS: Record<HeroDraftId, HeroDraft> = {
	a: {
		id: "a",
		headline: "North County homes,\nhandled with a plan.",
		subtext: "Fallbrook, Bonsall, Temecula, and Oceanside.",
		trust: HOME_TRUST,
		image: "/photos/hero-draft-a.jpg",
		alt: "A house on a bright green hillside in daylight",
		source: "https://www.pexels.com/photo/trees-around-house-on-green-hill-18353562/",
		layout: "bleed",
	},
	b: {
		id: "b",
		headline: "Selling or buying in North County?\nStart here.",
		subtext: "A plan for the home you sell, and the home you buy.",
		trust: HOME_TRUST,
		image: "/photos/hero-draft-b.jpg",
		alt: "A single-story ranch house with a green lawn in daylight",
		source: "https://www.pexels.com/photo/front-view-of-a-residential-house-in-the-suburbs-8031882/",
		layout: "split",
	},
	c: {
		id: "c",
		headline: "Fallbrook to Oceanside,\nyour move starts here.",
		subtext: "Bonsall and Temecula, with the same plan.",
		trust: HOME_TRUST,
		image: "/photos/hero-draft-c.jpg",
		alt: "A warm late-day street lined with houses",
		source: "https://www.pexels.com/photo/charming-yellow-houses-in-suburban-street-at-sunset-38424249/",
		layout: "bleed",
	},
	d: {
		id: "d",
		headline: "Sell with confidence.\nBuy with a plan.",
		subtext: HOME_SUBTEXT,
		trust: HOME_TRUST,
		image: "/photos/hero-d3.jpg",
		alt: "Palm-lined street at sunset leading to the ocean",
		source: "repo:/photos/hero-d3.jpg",
		layout: "center",
	},
	e: {
		id: "e",
		headline: "Sell with confidence.\nBuy with a plan.",
		subtext: HOME_SUBTEXT,
		trust: HOME_TRUST,
		image: "/photos/hero-draft-e.jpg",
		alt: "Spanish-style homes and tall palm trees in warm late-day light",
		source: "https://www.pexels.com/photo/charming-southern-california-homes-at-sunset-30151761/",
		layout: "center",
		focus: "center 78%",
	},
	f: {
		id: "f",
		headline: "Your North County home plan starts here.",
		subtext: HOME_SUBTEXT,
		trust: HOME_TRUST,
		image: "/photos/hero-draft-f.jpg",
		alt: "A modern white house with a palm tree in warm light",
		source: "https://www.pexels.com/photo/modern-white-house-with-palm-trees-and-patio-30211366/",
		layout: "center",
	},
	g: {
		id: "g",
		headline: "Coastal homes,\nwith a steady plan.",
		subtext: "Fallbrook, Bonsall, Temecula, and Oceanside.",
		trust: HOME_TRUST,
		image: "/photos/hero-draft-g.jpg",
		alt: "A modern white house with a palm tree and a pool",
		source: "https://unsplash.com/photos/1512917774080-9991f1c4c750",
		layout: "lux-light",
		focus: "center 40%",
	},
	h: {
		id: "h",
		headline: "Sell with confidence.\nBuy with a plan.",
		subtext: HOME_SUBTEXT,
		trust: HOME_TRUST,
		image: "/photos/hero-draft-h.jpg",
		alt: "A modern glass house at dusk with warm interior light",
		source: "https://www.pexels.com/photo/exterior-of-a-modern-villa-13752348/",
		layout: "lux-dark",
		focus: "center",
	},
};

export function heroDraftFromSearch(search: string): HeroDraftId | null {
	const raw = search.startsWith("?") ? search.slice(1) : search;
	const value = new URLSearchParams(raw).get("draft");
	if (value === "a" || value === "b" || value === "c" || value === "d" || value === "e" || value === "f" || value === "g" || value === "h") return value;
	return null;
}
