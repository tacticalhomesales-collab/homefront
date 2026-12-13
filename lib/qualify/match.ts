export const QUALIFY_AREAS = [
	{ id: "fallbrook", name: "Fallbrook", path: "/real-estate/fallbrook", blurb: "In-town homes and larger lots toward De Luz and Bonsall." },
	{ id: "oceanside", name: "Oceanside", path: "/real-estate/oceanside", blurb: "Coast, downtown, and households moving for Camp Pendleton." },
	{ id: "temecula", name: "Temecula", path: "/real-estate/temecula", blurb: "Old Town at the center, with the commute along I-15." },
	{ id: "vista", name: "Vista", path: "/real-estate/vista", blurb: "Inland North County, between Oceanside and San Marcos." },
	{ id: "bonsall", name: "Bonsall", path: "/real-estate/bonsall", blurb: "Rural lots between Fallbrook and Oceanside." },
	{ id: "murrieta", name: "Murrieta", path: "/real-estate/murrieta", blurb: "Southwest Riverside County, just north of Temecula." },
	{ id: "escondido", name: "Escondido", path: "/real-estate/escondido", blurb: "A larger inland city east of the coast." },
] as const;

export type QualifyArea = (typeof QUALIFY_AREAS)[number]["id"];
export type ServiceStatus = "veteran" | "active" | "neither";
export type FirstTime = "yes" | "no" | "unsure";
export type QualifyGoal = "buy" | "sell";
export type Timeline = "now" | "1-3" | "3-6" | "exploring";

export type QualifyAnswers = {
	service: ServiceStatus;
	firstTime: FirstTime;
	area: QualifyArea;
	timeline: Timeline;
	goal: QualifyGoal;
};

export type QualifyCard = {
	id: string;
	title: string;
	body: string;
	href?: string;
	hrefLabel?: string;
};

const SERVED = new Set<ServiceStatus>(["veteran", "active"]);

export function matchQualify(answers: QualifyAnswers): QualifyCard[] {
	const area = QUALIFY_AREAS.find((item) => item.id === answers.area) || QUALIFY_AREAS[0];
	const buying = answers.goal === "buy";
	const cards: QualifyCard[] = [];
	if (buying && SERVED.has(answers.service)) {
		cards.push({
			id: "va-education",
			title: "VA homebuying education",
			body: "If you served, you can talk with a local agent about buying a home. When financing comes up, it is through a preferred lender. HomeFront does not make that decision.",
			href: "/va-homebuying-north-county",
			hrefLabel: "Read the VA homebuying guide",
		});
		cards.push({
			id: "veteran-savings",
			title: "Veteran & First Responder Savings",
			body: "Save up to $10,000 at closing, as a credit when you buy or a lower listing fee when you sell. Savings equal 1% of the purchase or sale price, up to $10,000 (homes priced up to $1,000,000). Commissions are negotiable and not set by law. Buyer credits are subject to lender guidelines. California only. Ask us for details.",
		});
	}
	if (buying && (answers.firstTime === "yes" || answers.firstTime === "unsure")) {
		cards.push({
			id: "first-time",
			title: "First-time buyer information",
			body: "A first purchase usually means tours, an offer, inspections, and escrow. An agent can walk through those steps with you. This is not an assistance program.",
			href: "/buying",
			hrefLabel: "Buying a home",
		});
	}
	if (!buying) {
		cards.push({
			id: "selling",
			title: "Selling",
			body: "A local agent can talk through preparation, price, and the listing. HomeFront does not quote a result on this page.",
			href: "/sell",
			hrefLabel: "Request a home value",
		});
	}
	cards.push({
		id: "city",
		title: `${area.name} info`,
		body: area.blurb,
		href: area.path,
		hrefLabel: `See ${area.name}`,
	});
	return cards;
}
