import type { BlogPost } from "@/lib/blogPosts";
import { MARKET_REPORT_CITIES, MARKET_REPORT_PERIOD } from "@/lib/marketReport";

export const HOUSE_WORTH_POST_SLUG = "how-much-is-my-house-worth-fallbrook-oceanside-vista";

const fallbrookMarket = MARKET_REPORT_CITIES.find((city) => city.id === "fallbrook");
const oceansideMarket = MARKET_REPORT_CITIES.find((city) => city.id === "oceanside");
const temeculaMarket = MARKET_REPORT_CITIES.find((city) => city.id === "temecula");

if (!fallbrookMarket || !oceansideMarket || !temeculaMarket) {
	throw new Error("Market report cities missing for house-worth copy");
}

export const HOUSE_WORTH_POST: BlogPost = {
	slug: HOUSE_WORTH_POST_SLUG,
	title: "How Much Is My House Worth in Fallbrook, Oceanside, or Vista?",
	heading: "How Much Is My House Worth",
	subtitle: "Online estimate vs. assessed value vs. market analysis",
	description:
		"How much is my house worth in Fallbrook, Oceanside, or Vista? Compare an online estimate, assessed value, and a market analysis, then see how nearby sales set a list price.",
	published: "2026-12-26",
	updated: "2026-12-26",
	eyebrow: "Selling in North County",
	cover: {
		src: "/photos/hero-luxury.jpg",
		alt: "North County home exterior for a guide to how much a house is worth in Fallbrook, Oceanside, or Vista",
		width: 1600,
		height: 1067,
	},
	author: "Kienan Wubs, DRE #02044387",
	authorDetail: "Marine Corps veteran, HomeFront Realty Group",
	lede: "How much is my house worth is a fair first question, and one Fallbrook, Oceanside, or Vista house can show three different numbers. An online estimate is a starting point. Assessed value is for the tax bill. A market analysis is for setting a list price. Each figure answers a different question.",
	stats: [
		{ value: fallbrookMarket.medianSalePrice, label: "Fallbrook Nov 2026" },
		{ value: oceansideMarket.medianSalePrice, label: "Oceanside Nov 2026" },
		{ value: "7.24%", label: "Off-market Zestimate" },
	],
	comparison: {
		heading: "Online estimate, assessed value, appraisal, and market analysis",
		caption:
			"Each figure answers a different question. None of these is a promised sale price. Zillow and Redfin publish the online-estimate figures cited above.",
		columns: ["", "Who makes it", "What it's for", "Its limits"],
		rows: [
			{
				label: "Online estimate",
				cells: [
					"An automated model from a listing site",
					"A starting point for what a home may be worth",
					"Not an appraisal. Off-market homes miss by more than listed homes.",
				],
			},
			{
				label: "Assessed value",
				cells: [
					"The county assessor",
					"The property tax bill",
					"Can lag sale prices under Proposition 13.",
				],
			},
			{
				label: "Appraisal",
				cells: [
					"An appraiser",
					"A written opinion of what a property is worth",
					"A written opinion, not a list price by itself.",
				],
			},
			{
				label: "Market analysis",
				cells: [
					"A real estate agent",
					"Setting a list price from nearby sales",
					"Not an appraisal.",
				],
			},
		],
	},
	sections: [
		{
			heading: "What is the short answer?",
			paragraphs: [
				"If you are asking what is my home worth, start with the online estimate, treat the tax bill as a tax figure, and use a market analysis when you need a list price. Those three numbers can all be real and still disagree, because they are built for different jobs.",
				`${MARKET_REPORT_PERIOD} city-wide closed sales from HomeFront’s [North County market update](/market-report): Fallbrook median sale price ${fallbrookMarket.medianSalePrice} (${fallbrookMarket.homesSold} homes sold), Oceanside ${oceansideMarket.medianSalePrice} (${oceansideMarket.homesSold} homes sold), and Temecula ${temeculaMarket.medianSalePrice} (${temeculaMarket.homesSold} homes sold). Those figures are snapshots of homes that already closed. They are not a price for one address. This update does not include a Vista median. Home values in Vista CA still have to be read from nearby sales.`,
				"The steps after a first look at value are in [how selling a home in Fallbrook or North County works](/blog/how-does-selling-a-home-in-fallbrook-or-north-county-work).",
			],
		},
		{
			heading: "How accurate are online estimates?",
			paragraphs: [
				"People often search for the most accurate home value estimator. [Zillow](https://www.zillow.com/z/zestimate/) and [Redfin](https://www.redfin.com/redfin-estimate) both publish median error figures, and both describe the online number as a starting point. Zillow says the Zestimate is not an appraisal.",
				"Zillow reports a nationwide median error of 1.80% for listed homes and 7.24% for off-market homes. For the San Diego metro, the listed-home median error is 1.75%. In plain terms, half of the Zestimates in that group land closer to the sale price than the published figure, and half land farther.",
				"Redfin reports a median error of 2.01% for listed homes and 7.99% for off-market homes. California off-market homes show a 7.09% median error. Redfin also says its estimate is a starting point, not an appraisal.",
				"Here is an illustration using a national error figure, not a price for any one house: 7.24% of Fallbrook’s $922,500 November 2026 city-wide median is about $66,800. How accurate are Zillow estimates for one Fallbrook, Oceanside, or Vista house? The published figures describe typical misses. They do not tell you the miss on your street.",
			],
		},
		{
			heading: "Why doesn't the tax bill match sale value?",
			paragraphs: [
				"Assessed value vs. market value is a different comparison. Under Proposition 13, a home is generally reassessed only on a change of ownership or new construction, and annual increases are generally capped at 2%. Source: [California State Board of Equalization Publication 29](https://www.boe.ca.gov/proptaxes/pdf/pub29.pdf).",
				"Taxable value is generally the lower of the adjusted base value or market value on January 1, with exceptions. See [California Revenue and Taxation Code section 51](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=RTC&sectionNum=51).",
				"That is why a long-time owner’s assessed value can sit well below recent sale prices. The tax figure is doing tax work. It is not a list price, and it is not a substitute for nearby sales.",
			],
		},
		{
			heading: "How do an online estimate, assessed value, appraisal, and market analysis compare?",
			showComparison: true,
			paragraphs: [
				"An appraisal is a written opinion of what a property is worth. Source: [Consumer Financial Protection Bureau](https://www.consumerfinance.gov/ask-cfpb/what-is-an-appraisal-en-167/). A market analysis looks at nearby sales to help set a list price. A market analysis is not an appraisal.",
				"Use the table to match the number you have with the question you are asking. An online estimate can start the conversation. Assessed value belongs on the tax bill. An appraisal is a written opinion of value. A market analysis is the tool for a list price.",
			],
		},
		{
			heading: "What should you check by area?",
			paragraphs: [
				"A real price is built from nearby sales that match the house, not from a city-wide median alone. [Fannie Mae](https://singlefamily.fanniemae.com/media/39861/display) says comparable sales should match in site, room count, living area, style, and condition, come from the same neighborhood when possible, and may be older in rural areas.",
				"Fallbrook and Bonsall often turn on acreage, water, septic, and access. Oceanside often turns on salt-air wear and HOA rules. Vista needs sales from the same neighborhood and lot type. This brief does not quote dollar adjustments for those items, and it does not quote a Vista median.",
			],
			cards: [
				{
					badge: "Fallbrook and Bonsall",
					title: "Acreage, water, septic, and access",
					body: "Two nearby houses can differ on lot size, water source, septic, and how you reach the property. Match those facts before you treat a sale as a comparable.",
					icon: "home",
				},
				{
					badge: "Oceanside",
					title: "Salt-air wear and HOA rules",
					body: "Near the coast, exterior wear from salt air can matter. In a planned community, read the HOA rules before you compare the home with a house that has none.",
					icon: "gate",
				},
				{
					badge: "Vista",
					title: "Same neighborhood and lot type",
					body: "Home values in Vista CA still need nearby sales from the same neighborhood and the same lot type. This market update does not include a Vista median.",
					icon: "range",
				},
			],
		},
		{
			heading: "How do you get a useful number?",
			paragraphs: [
				"First, fix your home facts on the sites that publish an online estimate. Square footage, room count, and unfinished work change the starting point if the public record is wrong or incomplete.",
				"Next, list repairs and upgrades a buyer would notice. Condition is one of the matching points Fannie Mae names for comparable sales, along with site, room count, living area, and style.",
				"Then review nearby sales that match the house. A city-wide median is a snapshot. A useful list price comes from those nearby sales, plus the condition of the home in front of you. The instant home estimate is a starting point, not a list price.",
			],
		},
	],
	faqs: [
		{
			question: "Is assessed value the same as market value?",
			answer:
				"No. Assessed value is generally tied to Proposition 13: a home is generally reassessed only on a change of ownership or new construction, and annual increases are generally capped at 2%. Market value is what nearby sales support. Taxable value is generally the lower of the adjusted base value or market value on January 1, with exceptions.",
		},
		{
			question: "How accurate is a Zestimate?",
			answer:
				"Zillow reports a nationwide median error of 1.80% for listed homes and 7.24% for off-market homes, and 1.75% for San Diego metro listed homes. Zillow says the Zestimate is not an appraisal. Half of the estimates in each group land closer than the published figure, and half land farther.",
		},
		{
			question: "Is a market analysis an appraisal?",
			answer:
				"No. An appraisal is a written opinion of what a property is worth. A market analysis is a review of nearby sales used to help set a list price. It is not an appraisal.",
		},
	],
	cta: "seller",
	ctaNote:
		"The estimate is a starting point, not a list price. A HomeFront agent can review nearby sales for your Fallbrook, Oceanside, or Vista home. Kienan Wubs, DRE #02044387, Marine Corps veteran, HomeFront Realty Group, brokered by Stemmerman Realty Group, DRE #02160224.",
};
