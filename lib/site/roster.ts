export const TEAM_LINE_DIGITS = "4424368161";

export type RosterMember = {
	id: string;
	name: string;
	title: string;
	/** Ten digits. */
	phone: string;
	/** False for an office line that is called, not texted. */
	text?: boolean;
	photo: string;
	/** CSS object-position for the round avatar. Omitted photos stay centered. */
	photoPosition?: string;
	note: string;
	license: string;
	/** Short bio. Facts already published on the site, not new claims. */
	bio: readonly string[];
};

export const ROSTER: readonly RosterMember[] = [
	{
		id: "kienan",
		name: "Kienan Wubs",
		title: "Team Lead",
		phone: TEAM_LINE_DIGITS,
		photo: "/photos/team-kienan.jpg",
		note: "Retired Marine Corps engineer. He has helped clients since 2016 and leads HomeFront Realty Group in Fallbrook.",
		license: "DRE #02044387",
		bio: [
			"Kienan Wubs is the team lead and the founder of HomeFront Realty Group and TheHomeFront.ai. He is a retired U.S. Marine and Marine Corps engineer, and he holds an MBA.",
			"He is a licensed California general contractor and a California REALTOR®. He has helped clients since 2016 and leads HomeFront Realty Group in Fallbrook.",
		],
	},
	{
		id: "leo",
		name: "Leo Corda",
		title: "Real Estate Agent",
		phone: "7605768447",
		photo: "/photos/team-leo.jpg",
		note: "Focused on Fallbrook, Bonsall, and surrounding areas. Leo helps clients buy and sell with clarity, careful preparation, and a calm, thoughtful approach.",
		license: "DRE #02243229",
		bio: [
			"Leo Corda is a real estate agent with HomeFront Realty Group. He is focused on Fallbrook, Bonsall, and surrounding areas.",
			"He helps clients buy and sell with clarity, careful preparation, and a calm, thoughtful approach.",
		],
	},
	{
		id: "levi",
		name: "Levi Cueto",
		title: "Real Estate Agent",
		phone: "9515141058",
		photo: "/photos/team-levi.jpg",
		/** 640×853 portrait. Pin to the top so the circular crop keeps his hair in frame. */
		photoPosition: "50% 0%",
		note: "Calm, patient, and down-to-earth, Levi gives honest, straightforward guidance whether you're buying, selling, or moving.",
		license: "DRE #02281985",
		bio: [
			"Levi Cueto is a real estate agent with HomeFront Realty Group.",
			"He is calm, patient, and down-to-earth, and he gives honest, straightforward guidance whether you are buying, selling, or moving.",
		],
	},
	{
		id: "michael",
		name: "Michael Mariande",
		title: "Real Estate Agent",
		phone: "7135012342",
		photo: "/photos/team-michael.jpg",
		note: "A Navy veteran with an MBA, Michael helps buyers and sellers across North San Diego County with clear thinking and a steady approach.",
		license: "DRE #02447998",
		bio: [
			"Michael Mariande is a real estate agent with HomeFront Realty Group. He is a Navy veteran with an MBA.",
			"He helps buyers and sellers across North San Diego County with clear thinking and a steady approach.",
		],
	},
	{
		id: "krista",
		name: "Krista Stemmerman",
		title: "Broker/Owner, Stemmerman Realty Group",
		phone: "7608157415",
		text: false,
		photo: "/photos/team-krista.jpg",
		photoPosition: "center 12%",
		note: "Krista built her own brokerage, Stemmerman Realty Group, in Fallbrook. A Carlsbad native, she's loved homes since she was a little girl dragging her parents to model-home tours. Her passion is helping North County buyers and sellers make their real estate goals a reality, and her designer eye for staging helps her clients' homes stand out.",
		license: "DRE #01928647",
		bio: [
			"Krista built her own brokerage, Stemmerman Realty Group, in Fallbrook. A Carlsbad native, she's loved homes since she was a little girl dragging her parents to model-home tours. Her passion is helping North County buyers and sellers make their real estate goals a reality, and her designer eye for staging helps her clients' homes stand out.",
		],
	},
];

export function formatPhone(digits: string): string {
	const cleaned = digits.replace(/\D/g, "");
	if (cleaned.length !== 10) return digits;
	return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
}

export function telHref(digits: string): string {
	return `tel:+1${digits.replace(/\D/g, "")}`;
}

export const HERO_SAVINGS_TITLE = "Veteran & First Responder Savings";
export const HERO_SAVINGS_BODY =
	"Save up to $10,000 at closing, as a credit when you buy or a lower listing fee when you sell.";
export const HERO_SAVINGS_FINE =
	"Savings equal 1% of the purchase or sale price, up to $10,000 (homes priced up to $1,000,000). Commissions are negotiable and not set by law. Buyer credits are subject to lender guidelines. California only. Ask us for details.";
