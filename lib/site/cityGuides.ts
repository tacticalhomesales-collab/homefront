export type CityFaq = { question: string; answer: string };

export type CityGuideContent = {
	slug: string;
	sections: { heading: string; paragraphs: string[] }[];
	faqs: CityFaq[];
};

export function cityGuideWordCount(guide: CityGuideContent): number {
	const parts = [
		...guide.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
		...guide.faqs.flatMap((faq) => [faq.question, faq.answer]),
	];
	return parts.join(" ").split(/\s+/).filter(Boolean).length;
}

const vaNote =
	"If VA financing is part of the purchase, a preferred lender and the VA decide. HomeFront helps with the home. This is education, not a loan offer.";

export const CITY_GUIDES: Record<string, CityGuideContent> = {
	fallbrook: {
		slug: "fallbrook",
		sections: [
			{
				heading: "At a glance",
				paragraphs: [
					"Unincorporated community in north San Diego County, inland from the coast.",
					"In-town streets near Main Avenue differ from larger lots toward Bonsall, De Luz, and Reche Road.",
					"Highway 76 runs west to Oceanside and east toward Interstate 15. Camp Pendleton is to the west.",
				],
			},
		],
		faqs: [
			{
				question: "Is Fallbrook a city?",
				answer: "No. It is an unincorporated community in San Diego County, not an incorporated city.",
			},
			{
				question: "What should I ask about a rural property?",
				answer: "Ask about water, septic, access, and brush clearance. A view lot and an in-town lot are different purchases.",
			},
			{
				question: "Can a service member use VA financing here?",
				answer: vaNote,
			},
		],
	},
	oceanside: {
		slug: "oceanside",
		sections: [
			{
				heading: "At a glance",
				paragraphs: [
					"Incorporated city on the Pacific, directly south of Camp Pendleton.",
					"West of Interstate 5 is the pier, harbor, and coast. East are planned communities and Morro Hills.",
					"Interstate 5, Highway 76, and Highway 78 are the main trips.",
				],
			},
		],
		faqs: [
			{
				question: "Is Oceanside only the pier and the harbor?",
				answer: "No. East of Interstate 5 there are planned communities and more rural pockets such as Morro Hills.",
			},
			{
				question: "How does Camp Pendleton fit a home search?",
				answer: "The base sits on the north side. Households often compare Oceanside with Vista, Bonsall, and Fallbrook.",
			},
			{
				question: "What should I check in a coastal or HOA home?",
				answer: "Ask about salt-air wear near the water, and read the association rules when there is an HOA.",
			},
			{
				question: "Does HomeFront make VA loan decisions?",
				answer: vaNote,
			},
		],
	},
	temecula: {
		slug: "temecula",
		sections: [
			{
				heading: "At a glance",
				paragraphs: [
					"Incorporated city in southwest Riverside County, on Interstate 15 north of San Diego County.",
					"Old Town, wine country to the east, and planned communities such as Redhawk and Harveston are different places.",
					"Interstate 15 is the commute. Drive it at the hour you would leave.",
				],
			},
		],
		faqs: [
			{
				question: "Is wine country the same as the freeway neighborhoods?",
				answer: "No. Wine country is larger lots and different roads. Planned communities have their own associations.",
			},
			{
				question: "What should I know about commuting?",
				answer: "Interstate 15 runs south toward San Diego County and north through Murrieta. Drive it on a weekday.",
			},
			{
				question: "Who decides on financing?",
				answer: "The lender. HomeFront walks through the home and the offer. This page is not a loan offer.",
			},
		],
	},
	vista: {
		slug: "vista",
		sections: [
			{
				heading: "At a glance",
				paragraphs: [
					"Incorporated city inland of Oceanside and west of San Marcos, along Highway 78.",
					"Downtown Main Street, Shadowridge, and north Vista toward Bonsall are different searches.",
					"A trip to Camp Pendleton is usually Highway 78 west into Oceanside, then north.",
				],
			},
		],
		faqs: [
			{
				question: "Where is Vista relative to Oceanside?",
				answer: "Inland of Oceanside and west of San Marcos on Highway 78. The coast is a freeway trip west.",
			},
			{
				question: "Is Shadowridge the same as downtown?",
				answer: "No. Shadowridge is a planned community. Downtown is the Main Street area. North Vista is a third setting.",
			},
			{
				question: "Who decides on VA financing?",
				answer: vaNote,
			},
		],
	},
	bonsall: {
		slug: "bonsall",
		sections: [
			{
				heading: "At a glance",
				paragraphs: [
					"Unincorporated community between Fallbrook and Oceanside, along Highway 76.",
					"Rural lots are common. Wells, septic, and private roads are normal questions.",
					"Highway 76 west goes toward Oceanside and the base. East goes toward Fallbrook.",
				],
			},
		],
		faqs: [
			{
				question: "Is Bonsall part of Fallbrook or Oceanside?",
				answer: "Neither. It sits between them. Fallbrook is east and Oceanside is west along Highway 76.",
			},
			{
				question: "What should I inspect on a lot?",
				answer: "Water, septic, access, and outbuildings. Two nearby homes may not share the same setup.",
			},
			{
				question: "Can VA financing be used on a rural property?",
				answer: "Ask a preferred lender. Access and utilities can affect the review. The lender and the VA decide.",
			},
		],
	},
	murrieta: {
		slug: "murrieta",
		sections: [
			{
				heading: "At a glance",
				paragraphs: [
					"Incorporated city in southwest Riverside County, immediately north of Temecula.",
					"Interstate 15 and Interstate 215 split here. Downtown is along Washington Avenue.",
					"Communities such as Greer Ranch, Bear Creek, and Mapleton are not the same streets.",
				],
			},
		],
		faqs: [
			{
				question: "How is Murrieta different from Temecula?",
				answer: "It is the next city north, with its own downtown and the 15/215 split. Temecula has Old Town and wine country.",
			},
			{
				question: "Is French Valley inside Murrieta?",
				answer: "French Valley is a nearby unincorporated area to the east. Confirm whether a home is inside the city.",
			},
			{
				question: "Does HomeFront finance the purchase?",
				answer: vaNote,
			},
		],
	},
	escondido: {
		slug: "escondido",
		sections: [
			{
				heading: "At a glance",
				paragraphs: [
					"Incorporated inland city in San Diego County, on Interstate 15 and Highway 78.",
					"Downtown Grand Avenue, west Escondido, and the rural edges are different drives.",
					"It is not next to Camp Pendleton. A base trip is Highway 78 west or Interstate 15 toward Highway 76.",
				],
			},
		],
		faqs: [
			{
				question: "Is all of Escondido inside the city?",
				answer: "The city is incorporated. Areas shopped with it, including much of Hidden Meadows, can sit outside the city limits.",
			},
			{
				question: "How does it compare with Vista or Temecula?",
				answer: "Vista is west on Highway 78. Temecula is north on Interstate 15, in Riverside County.",
			},
			{
				question: "Who handles VA financing?",
				answer: vaNote,
			},
		],
	},
};
