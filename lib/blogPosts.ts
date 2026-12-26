import { CAMP_PENDLETON_BAH_POST } from "@/lib/blogCampPendletonPost";
import { FALLBROOK_BONSALL_POST } from "@/lib/blogFallbrookBonsallPost";
import { HOUSE_WORTH_POST, HOUSE_WORTH_POST_SLUG } from "@/lib/blogHouseWorthPost";
import { campPendletonBahCopy } from "@/lib/campPendletonBah2027";
import { MARKET_REPORT_CITIES, MARKET_REPORT_PERIOD, MARKET_REPORT_SOURCE_NOTE } from "@/lib/marketReport";

export const SITE_ORIGIN = "https://www.thehomefront.ai";

export type BlogFaq = { question: string; answer: string };

export type BlogCover = {
	src: string;
	alt: string;
	width: number;
	height: number;
};

export type BlogStat = {
	value: string;
	label: string;
};

export type BlogCardIcon = "range" | "wallet" | "shield" | "calendar" | "orders" | "reserve" | "exit" | "home" | "gate";

export type BlogCard = {
	title: string;
	body: string;
	badge?: string;
	icon?: BlogCardIcon;
};

export type BlogComparisonRow = {
	label: string;
	fallbrook?: string;
	bonsall?: string;
	cells?: string[];
};

export type BlogComparison = {
	heading: string;
	caption: string;
	columns: readonly string[];
	rows: BlogComparisonRow[];
};

export type BlogSection = {
	heading: string;
	paragraphs: string[];
	showBahTable?: boolean;
	showDisclaimer?: boolean;
	showComparison?: boolean;
	cards?: BlogCard[];
};

export type BlogPost = {
	slug: string;
	/** SEO document title and JSON-LD headline. */
	title: string;
	/** Visible H1 and /blog card title. Falls back to `title`. */
	heading?: string;
	subtitle?: string;
	description: string;
	published: string;
	updated: string;
	eyebrow: string;
	lede: string;
	sections: BlogSection[];
	faqs: BlogFaq[];
	cover: BlogCover;
	author?: string;
	authorDetail?: string;
	takeaways?: string[];
	stats?: BlogStat[];
	comparison?: BlogComparison;
	disclaimer?: string;
	cta?: "default" | "pcs" | "buyer" | "seller";
	ctaNote?: string;
};

export const BLOG_AUTHOR_BYLINE = "Kienan Wubs, DRE #02044387 · Marine Corps veteran";
export const BLOG_AUTHOR_BROKERAGE = "HomeFront Realty Group · Stemmerman Realty Group, DRE #02160224";
export const BLOG_AUTHOR_PHOTO = "/photos/team-kienan.jpg";

/** Signature-style top byline used only on the house-worth article. */
export const BLOG_AUTHOR_SIGNATURE_NAME = "Kienan Wubs";
export const BLOG_AUTHOR_SIGNATURE_ROLE = "Founder & Team Lead, HomeFront Realty Group";
export const BLOG_AUTHOR_SIGNATURE_CREDENTIALS = "MBA | USMC (Ret.)";
export const BLOG_AUTHOR_SIGNATURE_BROKERAGE = "Stemmerman Realty Group | Brokerage DRE #02160224";
export const BLOG_AUTHOR_SIGNATURE_LICENSE = "CA DRE #02044387";
export const BLOG_AUTHOR_SIGNATURE_JOB_TITLE = "Founder & Team Lead";

const fallbrookMarket = MARKET_REPORT_CITIES.find((city) => city.id === "fallbrook");
const oceansideMarket = MARKET_REPORT_CITIES.find((city) => city.id === "oceanside");
const temeculaMarket = MARKET_REPORT_CITIES.find((city) => city.id === "temecula");

if (!fallbrookMarket || !oceansideMarket || !temeculaMarket) {
	throw new Error("Market report cities missing for blog copy");
}

/**
 * Question-style local and PCS articles. Add about two posts a month.
 * Keep copy on buying, selling, PCS, and neighborhoods.
 * Do not invent home prices, counts, or market stats. Market figures must come from lib/marketReport.ts
 * or from a sourced Market Brief extract stored with the post.
 * Official BAH tables may be published when every pay-grade figure is sourced.
 */
export const BLOG_POSTS: readonly BlogPost[] = [
	HOUSE_WORTH_POST,
	FALLBROOK_BONSALL_POST,
	CAMP_PENDLETON_BAH_POST,
	{
		slug: "how-does-selling-a-home-in-fallbrook-or-north-county-work",
		title: "How Does Selling a Home in Fallbrook or North County Work?",
		description:
			"A plain walkthrough of selling a home in Fallbrook, Bonsall, Oceanside, Temecula, and nearby North County: pricing, listing, offers, escrow, and closing.",
		published: "2026-12-19",
		updated: "2026-12-19",
		eyebrow: "Selling in North County",
		cover: {
			src: "/photos/hero-luxury.jpg",
			alt: "Modern North County home at dusk for a Fallbrook and North County selling guide",
			width: 1600,
			height: 1067,
		},
		author: "Kienan Wubs, DRE #02044387",
		authorDetail: "Marine Corps veteran, HomeFront Realty Group",
		lede: "Selling a home here follows a familiar California path. The local work is pricing the specific house, preparing it, and matching the listing plan to the street it sits on.",
		sections: [
			{
				heading: "What does the selling process look like?",
				paragraphs: [
					"Most sales start with a conversation about the home, the timing, and what a buyer is likely to compare it with. A local agent looks at recent nearby sales, the condition of the house, and the lot, then talks through a listing price and a plan.",
					"After that, the usual steps are preparing the home, listing it, showing it, reviewing offers, opening escrow, completing inspections and disclosures, and closing. The order is ordinary. The details change with the property.",
				],
			},
			{
				heading: "How is a listing price chosen in Fallbrook or North County?",
				paragraphs: [
					"A useful price comes from recent sales on nearby streets, plus the home’s condition, lot, and upgrades. A city-wide median is a snapshot of homes that already closed. It is not a price for one address.",
					`${MARKET_REPORT_PERIOD} closed sales from HomeFront’s market update: Fallbrook median sale price ${fallbrookMarket.medianSalePrice} (${fallbrookMarket.homesSold} homes sold), Oceanside ${oceansideMarket.medianSalePrice} (${oceansideMarket.homesSold} homes sold), and Temecula ${temeculaMarket.medianSalePrice} (${temeculaMarket.homesSold} homes sold). ${MARKET_REPORT_SOURCE_NOTE}`,
					"Bonsall does not have a separate figure in that update. A Bonsall home still needs its own nearby sales, especially when wells, septic, access, or acreage set it apart from an in-town house.",
				],
			},
			{
				heading: "What should a seller prepare before listing?",
				paragraphs: [
					"Walk the house the way a buyer will. Note repairs that affect safety, water, roof, or daily use, and decide which cosmetic items are worth doing before photos.",
					"In Fallbrook and Bonsall, buyers often ask about water, septic, access, and brush clearance on larger lots. In Oceanside, salt-air wear and HOA rules can matter near the coast or in a planned community. In Temecula, association rules and the difference between Old Town, wine country, and freeway neighborhoods can change how a home is shown.",
				],
			},
			{
				heading: "What happens after the home is listed?",
				paragraphs: [
					"The home is marketed, shown, and offered to buyers. Offers can differ on price, timing, and contingencies. The seller reviews those terms, not only the headline number.",
					"If an offer is accepted, escrow opens with a neutral escrow holder. The buyer typically inspects the property. In California, the seller provides required disclosures, including the Transfer Disclosure Statement and natural-hazard information. Who pays which closing costs is written into the contract.",
				],
			},
			{
				heading: "How does escrow close?",
				paragraphs: [
					"Escrow stays open while inspections, agreed repairs, and remaining contract conditions are handled. When the conditions are met, the deed records and the sale closes.",
					"A HomeFront agent can walk through pricing, preparation, and the listing plan for a Fallbrook, Bonsall, Oceanside, Temecula, or nearby North County home. Start with an instant home estimate if you want a first look at the address.",
				],
			},
		],
		faqs: [
			{
				question: "Is a city median the same as my home’s value?",
				answer:
					"No. A city median is the middle sale price among homes that closed in that period. Lot size, condition, and location can put one home well above or below that middle number.",
			},
			{
				question: "Do Fallbrook and Bonsall sales work differently from Oceanside or Temecula?",
				answer:
					"The California sale process is the same. Rural lots more often raise water, septic, access, and brush questions. Coastal or HOA homes more often raise association rules and exterior wear.",
			},
			{
				question: "Where can I start if I am thinking about selling?",
				answer:
					"Use HomeFront’s instant home estimate for the address, or ask a local agent to review nearby sales and a listing plan. The estimate is a starting point, not a final list price.",
			},
		],
	},
	{
		slug: "pcsing-to-camp-pendleton-fallbrook-oceanside-or-temecula",
		title: "PCSing to Camp Pendleton? How to Choose Between Fallbrook, Oceanside, and Temecula",
		description:
			"How to compare Fallbrook, Oceanside, and Temecula for a Camp Pendleton PCS: location, commute, housing types, and what to check before you buy.",
		published: "2026-12-19",
		updated: "2026-12-19",
		eyebrow: "PCS and neighborhoods",
		cover: {
			src: "/photos/hero-d3.jpg",
			alt: "Palm-lined coastal street at sunset for a PCS to Camp Pendleton neighborhood guide",
			width: 1152,
			height: 864,
		},
		author: "Kienan Wubs, DRE #02044387",
		authorDetail: "Marine Corps veteran, HomeFront Realty Group",
		lede: "Camp Pendleton sits on the north side of Oceanside and west of Fallbrook. Temecula is farther inland, in southwest Riverside County. The right town depends on the gate you will use, the housing type you want, and the drive at the hour you will actually leave.",
		sections: [
			{
				heading: "Where is Camp Pendleton relative to these towns?",
				paragraphs: [
					"Oceanside is an incorporated city on the Pacific, directly south of Camp Pendleton. Highway 76 runs east from Oceanside toward Bonsall and Fallbrook. Interstate 5 and Highway 78 are the other main trips.",
					"Fallbrook is an unincorporated community in north San Diego County, inland from the coast. Camp Pendleton is to the west. Highway 76 runs west toward Oceanside and the base, and east toward Interstate 15.",
					"Temecula is an incorporated city in southwest Riverside County, on Interstate 15 north of San Diego County. It is not next to the base. A Pendleton commute is a freeway trip, and it should be driven on a weekday at the hour you would leave.",
				],
			},
			{
				heading: "How is daily life different in Fallbrook?",
				paragraphs: [
					"In-town streets near Main Avenue differ from larger lots toward Bonsall, De Luz, and Reche Road. A view lot and an in-town lot are different purchases.",
					"On a rural property, ask about water, septic, access, and brush clearance. Households who want more space often compare Fallbrook with Bonsall, which sits between Fallbrook and Oceanside along Highway 76.",
				],
			},
			{
				heading: "How is daily life different in Oceanside?",
				paragraphs: [
					"West of Interstate 5 is the pier, harbor, and coast. East of Interstate 5 there are planned communities and more rural pockets such as Morro Hills. Oceanside is not only the beach blocks.",
					"If you are looking near the water, ask about salt-air wear. If the home is in an association, read the HOA rules. Households moving for Camp Pendleton often compare Oceanside with Vista, Bonsall, and Fallbrook.",
				],
			},
			{
				heading: "How is daily life different in Temecula?",
				paragraphs: [
					"Old Town, wine country to the east, and planned communities such as Redhawk and Harveston are different places. Wine country is larger lots and different roads. Planned communities have their own associations.",
					"Interstate 15 is the commute, south toward San Diego County and north through Murrieta. If Pendleton is the duty station, time that drive before you write an offer.",
				],
			},
			{
				heading: "What should a PCS household compare before choosing?",
				paragraphs: [
					"Start with the gate and the hours you will travel, then compare housing type: in-town house, planned community, or larger lot. Confirm the school assignment for a specific address with the district, because nearby streets can feed different schools.",
					"If you already own a home that will sell as part of the move, line up that sale with the purchase timeline. A local agent can walk through areas, showing times, and offer terms. HomeFront’s buying page is the place to ask for homes that match the area you choose.",
				],
			},
		],
		faqs: [
			{
				question: "Is Fallbrook closer to Camp Pendleton than Temecula?",
				answer:
					"Fallbrook sits inland, with Camp Pendleton to the west. Temecula is north on Interstate 15 in Riverside County. Drive both routes at the hour you would actually leave.",
			},
			{
				question: "Is Oceanside only a beach town?",
				answer:
					"No. The coast is west of Interstate 5. East of the freeway there are planned communities and rural pockets such as Morro Hills.",
			},
			{
				question: "Should I also look at Bonsall?",
				answer:
					"If you want a rural lot between Fallbrook and Oceanside, yes. Ask about wells, septic, and the drive to town before you write.",
			},
			{
				question: "Where can I ask for homes after I pick an area?",
				answer:
					"Use HomeFront’s buying page to tell a local agent the city or area you want. If you also need to sell, start with the instant home estimate for that address.",
			},
		],
	},
];

export function blogPostPath(slug: string): string {
	return `/blog/${slug}`;
}

export function blogPostBySlug(slug: string, posts: readonly BlogPost[] = BLOG_POSTS): BlogPost | undefined {
	return posts.find((post) => post.slug === slug);
}

export function blogPostHeading(post: BlogPost): string {
	return post.heading?.trim() || post.title;
}

export function formatBlogDate(isoDate: string): string {
	const [year, month, day] = isoDate.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	});
}

export function blogPostCopy(post: BlogPost): string {
	return [
		post.slug,
		post.title,
		post.heading ?? "",
		post.subtitle ?? "",
		post.description,
		post.eyebrow,
		post.lede,
		post.author ?? "",
		post.authorDetail ?? "",
		post.cover.src,
		post.cover.alt,
		...(post.takeaways ?? []),
		...(post.stats ?? []).flatMap((stat) => [stat.value, stat.label]),
		post.comparison?.heading ?? "",
		post.comparison?.caption ?? "",
		...(post.comparison?.columns ?? []),
		...(post.comparison?.rows ?? []).flatMap((row) => [row.label, row.fallbrook ?? "", row.bonsall ?? "", ...(row.cells ?? [])]),
		...post.sections.flatMap((section) => [
			section.heading,
			...section.paragraphs,
			...(section.cards ?? []).flatMap((card) => [card.badge ?? "", card.title, card.body]),
		]),
		...post.faqs.flatMap((faq) => [faq.question, faq.answer]),
		post.disclaimer ?? "",
		post.ctaNote ?? "",
		post.sections.some((section) => section.showBahTable) ? campPendletonBahCopy() : "",
	].join("\n");
}

export function blogArticleJsonLd(post: BlogPost): Record<string, unknown> {
	const url = `${SITE_ORIGIN}${blogPostPath(post.slug)}`;
	return {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: post.title,
		description: post.description,
		datePublished: post.published,
		dateModified: post.updated,
		mainEntityOfPage: url,
		url,
		image: `${SITE_ORIGIN}${post.cover.src}`,
		author: post.author
			? {
					"@type": "Person",
					name: "Kienan Wubs",
					identifier: "DRE #02044387",
					jobTitle:
						post.slug === HOUSE_WORTH_POST_SLUG ? BLOG_AUTHOR_SIGNATURE_JOB_TITLE : "Marine Corps veteran",
					url: `${SITE_ORIGIN}/team/kienan`,
					worksFor: [
						{
							"@type": "Organization",
							name: "HomeFront Realty Group",
							url: SITE_ORIGIN,
						},
						{
							"@type": "Organization",
							name: "Stemmerman Realty Group",
							identifier: "DRE #02160224",
						},
					],
				}
			: {
					"@type": "Organization",
					name: "HomeFront Realty Group",
					url: SITE_ORIGIN,
				},
		publisher: [
			{
				"@type": "Organization",
				name: "HomeFront Realty Group",
				url: SITE_ORIGIN,
			},
			{
				"@type": "Organization",
				name: "Stemmerman Realty Group",
				identifier: "DRE #02160224",
			},
		],
	};
}

export function blogFaqJsonLd(post: BlogPost): Record<string, unknown> | null {
	if (post.faqs.length === 0) return null;
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: post.faqs.map((faq) => ({
			"@type": "Question",
			name: faq.question,
			acceptedAnswer: { "@type": "Answer", text: faq.answer },
		})),
	};
}

export function blogIndexJsonLd(posts: readonly BlogPost[] = BLOG_POSTS): Record<string, unknown> {
	return {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Market Brief",
		url: `${SITE_ORIGIN}/blog`,
		description:
			"HomeFront Market Brief on 2027 Camp Pendleton BAH rates, PCS moves, and buying or selling in North County.",
		hasPart: posts.map((post) => ({
			"@type": "Article",
			headline: post.title,
			url: `${SITE_ORIGIN}${blogPostPath(post.slug)}`,
			datePublished: post.published,
			image: `${SITE_ORIGIN}${post.cover.src}`,
		})),
	};
}

export function blogSitemapPaths(posts: readonly BlogPost[] = BLOG_POSTS): string[] {
	return ["/blog", ...posts.map((post) => blogPostPath(post.slug))];
}
