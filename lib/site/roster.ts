export const TEAM_LINE_DIGITS = "4424368161";

export type RosterMember = {
	id: string;
	name: string;
	title: string;
	phone: string;
	photo: string;
	note: string;
	license: string;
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
	},
	{
		id: "leo",
		name: "Leo Corda",
		title: "Real Estate Agent",
		phone: "7605768447",
		photo: "/photos/team-leo.jpg",
		note: "Focused on Fallbrook, Bonsall, and surrounding areas. Leo helps clients buy and sell with clarity, careful preparation, and a calm, thoughtful approach.",
		license: "DRE #02243229",
	},
	{
		id: "levi",
		name: "Levi Cueto",
		title: "Real Estate Agent",
		phone: "9515141058",
		photo: "/photos/team-levi.jpg",
		note: "Calm, patient, and down-to-earth, Levi gives honest, straightforward guidance whether you're buying, selling, or moving.",
		license: "DRE #02281985",
	},
	{
		id: "michael",
		name: "Michael Mariande",
		title: "Real Estate Agent",
		phone: "7135012342",
		photo: "/photos/team-michael.jpg",
		note: "A Navy veteran with an MBA, Michael helps buyers and sellers across North San Diego County with clear thinking and a steady approach.",
		license: "DRE #02447998",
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
