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

export const CITY_GUIDES: Record<string, CityGuideContent> = {
	fallbrook: {
		slug: "fallbrook",
		sections: [
			{
				heading: "Where Fallbrook sits",
				paragraphs: [
					"Fallbrook is an unincorporated community in northern San Diego County, inland from the coast and just south of the Riverside County line. Avocado and citrus groves still shape a lot of the roads, and the town center is small enough that Main Avenue and Mission Road are what people mean when they say downtown. Bonsall is to the south, Oceanside is west along Highway 76, and Interstate 15 is to the east through Rainbow. It is not a beach town and it is not a freeway suburb.",
				],
			},
			{
				heading: "Neighborhoods, groves, and lots",
				paragraphs: [
					"The useful split is the kind of lot, not a ranked list of neighborhoods. Streets near Main Avenue, Mission Road, and Live Oak Park are closer to shops, schools, and the library. South toward Winterwarm and Highway 76, parcels open up on the way to Bonsall. De Luz, northwest of town, is canyon and hillside country beside Camp Pendleton land, with longer driveways and fewer neighbors.",
					"East along Reche Road, Gird Road, and Stage Coach Lane, groves and larger lots are common, and some of those roads climb. Pala Mesa and the east side of Highway 76 sit on the way toward Interstate 15. A view lot, a horse property, and an in-town house can share a Fallbrook address and still be different purchases. Ask what is around the home, how you get a truck to it, and whether the grove or pasture is something you want to keep.",
				],
			},
			{
				heading: "Getting around",
				paragraphs: [
					"Highway 76 is the east-west spine. West, it runs through Bonsall toward Oceanside and the coast. East, it climbs toward Pala and the Interstate 15 connection for Temecula and Escondido. Mission Road and South Mission Road tie Fallbrook to Bonsall. There is no freeway through the middle of town, so drive the route at the hour you would actually leave.",
				],
			},
			{
				heading: "What buyers should look at",
				paragraphs: [
					"Ask what the home sits on before you fall for the view. Some in-town homes are served by a public water district. Many rural parcels use a well, a septic system, or both, and the condition of that system is part of the house. Propane, outbuildings, easements, and the grade of the driveway belong in the same conversation. A pretty orchard is also maintenance.",
					"Hillside and canyon properties can sit in fire-prone country, so brush clearance, insurance questions, and access for a fire truck are practical items, not fine print. Compare the lot, the structure, and the drive, not just the bedroom count. An agent can help you read an offer in that context: what you are asking the seller to repair, what you will inspect, and which terms matter if the property is on a well or a private road.",
				],
			},
			{
				heading: "What sellers should prepare",
				paragraphs: [
					"A Fallbrook listing is easier to understand when the practical facts are ready: the water source, septic or sewer, any leased solar, the outbuildings, and what the grove or pasture actually needs. Buyers coming from the coast often need a clear picture of access and utilities before they will treat a rural home like a tract house.",
					"A local agent can help you decide which repairs change the way the home shows and which ones can wait, and can talk through a price from nearby sales rather than from a county-wide label. HomeFront does not publish a value on this page. The useful next step is a conversation about the specific property, the lot, and how you want to time the listing.",
				],
			},
			{
				heading: "Camp Pendleton and VA homebuying",
				paragraphs: [
					"Camp Pendleton is west of Fallbrook. Households connected to the base often use Highway 76 toward Oceanside and the gates, or they split time between town and the coast. Living here is a different choice from living in Oceanside: more land, and a longer drive to the beach and to many base gates. Bonsall sits on that same Highway 76 path if you want a rural lot closer to the coast.",
					"If VA financing may be part of a purchase, it is through a preferred lender. The VA and the lender decide eligibility, the Certificate of Eligibility, and approval. HomeFront's work is the home search and the purchase. This page is education. It is not a loan offer, and it does not decide whether a benefit can be used.",
				],
			},
		],
		faqs: [
			{
				question: "Is Fallbrook a city?",
				answer:
					"Fallbrook is an unincorporated community in San Diego County, not an incorporated city. Roads and some utilities are county or district matters, which is worth knowing before you compare it with Oceanside or Vista.",
			},
			{
				question: "What should I ask about a rural Fallbrook property?",
				answer:
					"Ask about water, septic, access, easements, outbuildings, and brush clearance. A view lot and an in-town lot are different purchases even when the houses look similar on a flyer.",
			},
			{
				question: "How do people get to the coast or to Interstate 15?",
				answer:
					"Highway 76 runs west toward Oceanside and east toward Interstate 15. Mission Road connects south to Bonsall. Drive the route at the time of day you would commute before you decide the location works.",
			},
			{
				question: "Can a service member buy in Fallbrook with VA financing?",
				answer:
					"Eligible buyers can ask a preferred lender about VA financing for a home here. The lender and the VA decide eligibility and approval. HomeFront helps with the home, not the loan decision.",
			},
		],
	},
	oceanside: {
		slug: "oceanside",
		sections: [
			{
				heading: "Oceanside and the base",
				paragraphs: [
					"Oceanside is an incorporated city on the Pacific, directly south of Camp Pendleton. The harbor, the pier, and Coast Highway are the picture most people have of the city. Interstate 5 runs the length of it, Highway 76 comes in from Fallbrook and Bonsall, and Highway 78 runs east through Vista toward San Marcos and Escondido. The city still covers a wide stretch: a downtown home and an east-side house are not the same place.",
				],
			},
			{
				heading: "Coast, downtown, and the east side",
				paragraphs: [
					"West of Interstate 5, life is oriented to the water: downtown and the pier, the harbor, South Oceanside, and coastal neighborhoods such as Fire Mountain and St. Malo. Those areas are about the beach, the strand, and older or tightly built streets. Salt air is a real maintenance topic for anything metal, wood, or painted near the water.",
					"East of the freeway the city opens into neighborhoods and planned communities, including Jeffries Ranch, Ivey Ranch, Rancho Del Oro, and Ocean Hills, with Morro Hills farther east in a more agricultural pocket. The San Luis Rey river valley runs inland from the coast toward Bonsall. Guajome, on the way to Vista, is a different setting again: more park and neighborhood than pier. Tour more than one part of the city before you decide you have seen Oceanside.",
				],
			},
			{
				heading: "Commute corridors",
				paragraphs: [
					"Interstate 5 is the north-south freeway, toward the base in one direction and toward Carlsbad and the rest of coastal San Diego in the other. Highway 78 is the inland freeway to Vista, San Marcos, and Escondido. Highway 76 is the road to Bonsall and Fallbrook. Coast Highway still carries local trips along the water.",
					"The Sprinter rail line runs inland from Oceanside through Vista to Escondido, and the coastal Coaster serves the rail corridor along the shore. A household with one person on base and another inland should drive both the freeway version and the surface-street version of the trip. Gates, shift changes, and summer beach traffic do not show up on a map drawn at noon.",
				],
			},
			{
				heading: "What buyers should compare",
				paragraphs: [
					"Start with the side of Interstate 5 and the kind of street. Coastal blocks can mean smaller lots, older homes, and a walk toward the water. East-side communities often mean a homeowners association, planned amenities, and a drive to the beach. Morro Hills and other eastern pockets can feel closer to Fallbrook: groves, larger lots, and a longer hop to the pier.",
					"Read the association documents when there is an HOA, and ask about rental rules if that matters to you. Ask about flood zones near the river and the coast, and about the ordinary wear that salt air puts on a house. Compare offer terms the same way you would anywhere: what you will inspect, how the association or the lot affects the loan a lender will consider, and whether the commute to the base or to Highway 78 is the one you will actually drive.",
				],
			},
			{
				heading: "What sellers should prepare",
				paragraphs: [
					"Oceanside buyers often shop a neighborhood, not the whole city. A listing reads more clearly when the photos and the remarks match the setting: pier and downtown, a coastal hillside, a planned community, or an eastern lot. Association rules, parking, and any rental limits belong in the conversation early, because they decide who can write.",
					"Coastal condition matters. Buyers will look at windows, metal, decks, and exterior paint differently than they would inland. A local agent can help you choose repairs that change how the home shows and can talk through price from nearby sales in the same part of the city. HomeFront does not publish a value on this page.",
				],
			},
			{
				heading: "Military households and VA financing",
				paragraphs: [
					"Camp Pendleton's southern edge is Oceanside's northern edge. Many active-duty households look here first because the gates, the freeway, and everyday errands line up. Others look at Vista for a shorter inland commute on Highway 78, or at Fallbrook and Bonsall when they want more land and will drive Highway 76. None of those is automatically the right call. It depends on the unit, the gate, and the rest of the household.",
					"VA financing, when a buyer wants to use it, is through a preferred lender. The VA and the lender decide eligibility and approval, including whether a property and its association fit the loan. HomeFront helps you find the home and handle the purchase. This page is education, not a loan offer.",
				],
			},
		],
		faqs: [
			{
				question: "Is Oceanside only the pier and the harbor?",
				answer:
					"No. Downtown and the coast are one part of the city. East of Interstate 5 there are planned communities, older neighborhoods, and more rural pockets such as Morro Hills. Tour more than one area.",
			},
			{
				question: "How does Camp Pendleton fit into a home search?",
				answer:
					"The base sits on Oceanside's north side. Households connected to the base often compare Oceanside with Vista, Bonsall, and Fallbrook based on the gate they use and how much land they want.",
			},
			{
				question: "What should I check in a coastal or HOA home?",
				answer:
					"Ask about salt-air wear near the water, and read the association rules when there is an HOA. Parking, rental limits, and the condition of shared areas all change who the home fits.",
			},
			{
				question: "Does HomeFront make VA loan decisions?",
				answer:
					"No. VA financing is through a preferred lender. The VA and the lender decide eligibility and approval. HomeFront's role is the home search and the purchase.",
			},
		],
	},
	temecula: {
		slug: "temecula",
		sections: [
			{
				heading: "Temecula in the valley",
				paragraphs: [
					"Temecula is an incorporated city in southwest Riverside County, on Interstate 15 between San Diego County and Murrieta. Old Town is the historic center. Wine country runs east along Rancho California Road and the De Portola corridor, on different roads from the master-planned neighborhoods closer to the freeway. Murrieta is the next city north. The two get searched together even though they are separate cities.",
				],
			},
			{
				heading: "Old Town, wine country, and planned neighborhoods",
				paragraphs: [
					"Old Town is walkable in a way most of the valley is not: a compact grid, older buildings, and streets that fill up for events. Wine country to the east is groves, wineries, and homes on larger lots along roads that were not built as commuter freeways. Those two ends of town attract different buyers.",
					"Between them are master-planned communities that buyers usually name directly: Redhawk, Wolf Creek, Temeku Hills, Harveston, Crowne Hill, Morgan Hill, Vintage Hills, Paloma del Sol, and Roripaugh Ranch among them. Each has its own streets, association, and feel. A Temecula address does not tell you whether you are on a hillside golf community, a family tract near the freeway, or a wine-country road. Ask which community, and go see the approach to it, not only the house.",
				],
			},
			{
				heading: "The Interstate 15 commute",
				paragraphs: [
					"Interstate 15 is the spine. Southbound it is the road toward San Diego County. Northbound it runs through Murrieta, where Interstate 215 splits off toward Menifee and Riverside, while Interstate 15 continues toward Corona. Local trips use Rancho California Road, Winchester Road, and the east-west streets that connect Old Town to the freeway and to wine country.",
					"If you work in Escondido, inland North County, or on the coast, drive Interstate 15 south at the hour you would leave, and drive it home. A Saturday trip to Old Town does not show you a weekday afternoon. Buyers comparing Temecula with Fallbrook should also try Highway 76 from Interstate 15, because some households split the difference: valley amenities in one direction, groves and a smaller town in the other.",
				],
			},
			{
				heading: "What buyers should look at",
				paragraphs: [
					"Read the community before you read the floor plan. Many Temecula homes sit in an HOA. The rules on paint, parking, rentals, and amenities are part of the purchase. Wine-country and eastern lots can bring the same rural questions you would ask in Fallbrook: road grade, outbuildings, and what the land needs. Hillside communities and valley-floor tracts do not live the same way in summer heat or in a winter storm.",
					"Compare the offer with the setting. A lender will care about the property type and any association. You should care about the drive to Interstate 15, the school run if you have one, and whether Old Town, a planned community, or wine country is the life you actually want. An agent can walk the comps in that same pocket instead of treating all of Temecula as one market.",
				],
			},
			{
				heading: "What sellers should prepare",
				paragraphs: [
					"Buyers shop Temecula by community. A listing that names the neighborhood clearly, and that has the association details ready, saves a week of mismatched showings. Preparation is ordinary and useful: repairs that show, a clean read of what is included, and a price conversation based on nearby sales in that community rather than on a valley-wide slogan.",
					"HomeFront does not publish a value on this page. A local agent can talk through condition, timing, and how wine-country property shows differently from a tract home near the freeway. If you are also considering a move inside the valley, Murrieta is the city immediately north and is worth a look before you assume you must stay in Temecula.",
				],
			},
			{
				heading: "Military and VA notes",
				paragraphs: [
					"Temecula is farther from Camp Pendleton than Oceanside, Vista, Bonsall, or Fallbrook. Some military households still choose it and commute south on Interstate 15, then west, because of the valley's housing and schools pattern. That drive is a real daily cost in time and attention. It is not the same decision as living next to the base.",
					"If VA financing is part of the plan, it goes through a preferred lender. The VA and the lender decide eligibility, approval, and whether the property fits. HomeFront helps with the home search and the purchase. This page is education, not a loan offer.",
				],
			},
		],
		faqs: [
			{
				question: "How do I start with a local agent in Temecula?",
				answer:
					"Text or call for a conversation. Say whether you are buying or selling, and which part of the city you mean. You do not have to decide on the first call.",
			},
			{
				question: "Is wine country the same as the neighborhoods by the freeway?",
				answer:
					"No. Wine country east of town is larger lots and different roads. Communities such as Redhawk, Harveston, and Wolf Creek are planned neighborhoods with their own associations. Tour the one you are actually considering.",
			},
			{
				question: "What should I know about commuting from Temecula?",
				answer:
					"Interstate 15 is the main corridor south toward San Diego County and north toward Murrieta. Drive it at commute time before you treat the distance as a small detail.",
			},
			{
				question: "What happens after an offer is accepted?",
				answer:
					"Inspections and escrow come next, and you close when the contract terms are met. Your agent walks you through each step. Any financing decision stays with the lender.",
			},
		],
	},
	vista: {
		slug: "vista",
		sections: [
			{
				heading: "Vista between the coast and the valley",
				paragraphs: [
					"Vista is an incorporated city in inland North County, between Oceanside and San Marcos. Highway 78 is the freeway that defines it, running west to the coast and east toward Escondido. The city is more compact and suburban than Fallbrook's groves and closer to everyday freeway errands than Bonsall's rural lots.",
					"People often land here when Oceanside's coast is not the priority and a commute on Highway 78 is. Downtown has its own main street, separate from the freeway commercial strips. The rest of the city is neighborhoods that feel different from block to block, especially once you leave the Shadowridge area and head north or toward Bonsall.",
				],
			},
			{
				heading: "Downtown, Shadowridge, and the edges",
				paragraphs: [
					"Downtown Vista is organized around Main Street, with the Moonlight Amphitheatre as a landmark people use for directions. It is a small downtown, not a second Oceanside pier. South and west, Shadowridge is the master-planned community many buyers ask for by name: a large area with its own streets and a different feel from the older grid.",
					"North Vista moves toward Bonsall and the Highway 76 corridor. South and east, the city runs toward Buena Creek and San Marcos. Breeze Hill and other mid-city neighborhoods sit between downtown and the larger planned areas. If someone says only \"Vista,\" ask which side of Highway 78 and whether they mean Shadowridge, downtown, or the north end.",
				],
			},
			{
				heading: "Roads and rail",
				paragraphs: [
					"Highway 78 is the regional trip. Melrose Drive and Sycamore Avenue are the north-south roads people use when they do not want the freeway. Emerald Drive and the surface streets around downtown handle local errands. The Sprinter stops in Vista on its run between Oceanside and Escondido, which matters for a household that can use the train for part of the week.",
					"A commute to Camp Pendleton is usually Highway 78 west into Oceanside, then north. A commute to Escondido or San Marcos stays on Highway 78 east. Drive the one you will actually take, including the surface-street version if your job sits off a freeway exit that backs up.",
				],
			},
			{
				heading: "What buyers should compare",
				paragraphs: [
					"Compare Vista with the city on either side before you commit to a house style. Oceanside adds the coast and the base and usually a different lot size. San Marcos, just east, is another freeway city on Highway 78. Fallbrook and Bonsall, to the north, trade the freeway for land. Inside Vista, compare downtown streets, Shadowridge, and the north end as separate searches.",
					"Ask about the association if the home has one, about parking, and about how the street connects to Highway 78. Older homes near downtown and newer homes in planned areas do not need the same inspection focus. An agent can keep the search inside the part of the city that matches the commute instead of pulling listings from the whole Highway 78 corridor.",
				],
			},
			{
				heading: "What sellers should prepare",
				paragraphs: [
					"Vista buyers often arrive comparing cities, so the listing should make the location obvious: downtown, Shadowridge, north Vista, or a specific street pattern near Highway 78. Condition, parking, and any association rules decide how many of those shoppers will tour.",
					"A price conversation should use nearby sales in the same part of Vista, not a blend of Oceanside and San Marcos. HomeFront does not publish a value on this page. A local agent can help you choose what to repair and how to time the listing around the way buyers in this corridor actually shop.",
				],
			},
			{
				heading: "Military and VA notes",
				paragraphs: [
					"Vista is inland of Camp Pendleton, not beside it. Households who choose it are usually trading a shorter drive to Highway 78 jobs, or a particular neighborhood, against a longer trip to the gates. Oceanside is the closer base city. Fallbrook is the closer rural town. Vista sits in the middle of that map.",
					"VA financing is through a preferred lender. The VA and the lender decide eligibility and approval. HomeFront helps you find the home and handle the purchase. This page is education, not a loan offer.",
				],
			},
		],
		faqs: [
			{
				question: "Where is Vista relative to Oceanside and San Marcos?",
				answer:
					"Vista sits inland of Oceanside and west of San Marcos along Highway 78. The coast and Camp Pendleton are a freeway trip west. Escondido is farther east on the same freeway.",
			},
			{
				question: "Is Shadowridge the same as downtown Vista?",
				answer:
					"No. Shadowridge is a large planned community. Downtown is the Main Street area near the Moonlight Amphitheatre. North Vista is a third setting, toward Bonsall. Look at the one you mean.",
			},
			{
				question: "What roads matter besides Highway 78?",
				answer:
					"Melrose Drive and Sycamore Avenue carry a lot of north-south trips. The Sprinter also stops in Vista between Oceanside and Escondido. Drive the local streets, not only the freeway.",
			},
			{
				question: "Who decides on VA financing?",
				answer:
					"A preferred lender, together with the VA. HomeFront does not approve loans. We help with the home search and the purchase.",
			},
		],
	},
	bonsall: {
		slug: "bonsall",
		sections: [
			{
				heading: "Bonsall on the Highway 76 corridor",
				paragraphs: [
					"Bonsall is an unincorporated community in northern San Diego County, between Fallbrook and Oceanside. Highway 76 and Mission Road are the main ways through. It does not have a downtown grid like Fallbrook's Main Avenue. Services, groceries, and errands often mean a short drive to Fallbrook, to Oceanside, or to the River Village area where Highway 76 meets Mission Road.",
					"People look here for rural lots: horses, groves, and space, with the coast and Camp Pendleton closer than they are from most of Fallbrook's eastern hills. It is still country. Wells, septic systems, and private roads are normal topics, not exceptions.",
				],
			},
			{
				heading: "Lots, canyons, and the village crossroads",
				paragraphs: [
					"The Highway 76 corridor and the Mission Road / Camino Del Rey connections are the addresses you will hear. Gopher Canyon runs through the hills on the way toward Hidden Meadows and the inland ridge. San Luis Rey Downs is one of the established spots people use as a landmark. Parcels range from homes clustered near the highway to lots where the driveway is part of the decision.",
					"Because Bonsall is unincorporated, two homes a mile apart can sit on different water setups and different road responsibilities. Do not assume the next listing matches the one you just toured. Ask who maintains the road, where water comes from, and how close the property really is to Highway 76 versus a canyon lane.",
				],
			},
			{
				heading: "Driving to town, the coast, and the base",
				paragraphs: [
					"Highway 76 west is Oceanside, the coast, and the usual path toward Camp Pendleton. Highway 76 east is Fallbrook and, farther on, the climb toward Interstate 15. Camino Del Rey and Mission Road tie the community together and south toward more of North County. There is no freeway exit in the middle of Bonsall.",
					"A commute is a highway drive before it becomes a freeway drive. That is acceptable for a lot of buyers and wrong for others. Drive it on a weekday morning toward the coast and on an afternoon back inland. If you also shop Fallbrook, the two towns are close enough that you should tour both before you decide the lot you want exists in only one of them.",
				],
			},
			{
				heading: "What buyers should ask",
				paragraphs: [
					"Start with water, septic, access, and easements. A well and a septic system are part of the house, and their condition belongs in the inspection plan. Outbuildings, fencing, and animal property should be written down so you know what conveys. Hillside parcels can add brush clearance and insurance questions.",
					"Then look at daily life. Where will you buy groceries, and how far is the gate or the job? Bonsall rewards buyers who want land and who have already decided they do not need a walkable downtown. If you want the pier or a freeway on-ramp at the end of the street, look at Oceanside or Vista and compare honestly.",
				],
			},
			{
				heading: "What sellers should prepare",
				paragraphs: [
					"Rural buyers ask direct questions early. Have clear answers on the water source, septic, road maintenance, solar leases, and what is included among barns, arenas, or guest quarters. Surprises after a showing cost more time here than they do in a tract neighborhood, because the pool of buyers is smaller and more specific.",
					"Price the property from nearby rural sales, not from Oceanside tract homes or from a Fallbrook downtown cottage. HomeFront does not publish a value on this page. A local agent can help you decide what to repair, what to explain, and how to present access so the right buyers can see the home without getting lost on the last mile.",
				],
			},
			{
				heading: "Military and VA notes",
				paragraphs: [
					"Bonsall is on the drive between Camp Pendleton and Fallbrook. Households that want more land than a typical Oceanside lot, and a shorter hop to the coast than eastern Fallbrook, often put it on the list. It is still a drive to the gates, and it is still unincorporated county.",
					"VA financing is through a preferred lender. Rural details such as access, utilities, and property type can matter to a lender's review. The VA and the lender decide eligibility and approval. HomeFront helps with the home, not the loan decision. This page is education, not a loan offer.",
				],
			},
		],
		faqs: [
			{
				question: "Is Bonsall part of Fallbrook or Oceanside?",
				answer:
					"Neither. Bonsall is its own unincorporated community between them. Fallbrook is inland to the east and Oceanside is west along Highway 76.",
			},
			{
				question: "What should I inspect on a Bonsall lot?",
				answer:
					"Plan on water, septic, access, easements, and outbuildings, plus brush clearance where the parcel is in the hills. Do not assume two nearby homes share the same setup.",
			},
			{
				question: "How do you get to Camp Pendleton or Interstate 15?",
				answer:
					"Highway 76 west leads toward Oceanside and the base. Highway 76 east leads toward Fallbrook and, farther on, Interstate 15. Drive it at the hour you would commute.",
			},
			{
				question: "Can VA financing be used on a rural property?",
				answer:
					"Ask a preferred lender. Access, utilities, and property type can affect the review. The lender and the VA decide. HomeFront does not approve financing.",
			},
		],
	},
	murrieta: {
		slug: "murrieta",
		sections: [
			{
				heading: "Murrieta north of Temecula",
				paragraphs: [
					"Murrieta is an incorporated city in southwest Riverside County, immediately north of Temecula. Interstate 15 runs through it, and Interstate 215 splits off here toward Menifee and the rest of Riverside County. People search the two cities together, but Murrieta has its own downtown, its own neighborhoods, and its own freeway junction.",
					"Like Temecula, it is an inland valley city. The coast and Camp Pendleton are a long drive south and then west. Buyers who choose Murrieta are usually choosing the valley, a particular community, or the Interstate 215 option, not a short hop to the beach.",
				],
			},
			{
				heading: "Downtown and the planned communities",
				paragraphs: [
					"Historic downtown Murrieta is centered along Washington Avenue, a smaller street grid than Temecula's Old Town and easy to miss if you only drive the freeway. Most of the housing people tour is in named communities. Greer Ranch, Bear Creek, Mapleton, California Oaks, and The Oaks come up constantly, and they are not interchangeable.",
					"French Valley, to the east, is a nearby unincorporated area that buyers sometimes lump in with Murrieta. It is not the same jurisdiction. If a listing matters to you, confirm whether it is in the city or outside it, and drive the approach from Interstate 15 or Interstate 215 rather than trusting the map label.",
				],
			},
			{
				heading: "Freeways and local trips",
				paragraphs: [
					"The Interstate 15 and Interstate 215 split is the regional fact. South on Interstate 15 is Temecula and then San Diego County. North on Interstate 15 continues toward Corona. Interstate 215 is the inland route toward Menifee and Riverside. Local east-west trips use streets such as Murrieta Hot Springs Road and Clinton Keith Road to get from the freeway to a community gate or a downtown block.",
					"Commute time on Interstate 15 south is the question to test if you work in San Diego County. Drive it on a weekday, both directions. A community that looks convenient at the junction can be a different trip once you are west of the freeway or east toward French Valley.",
				],
			},
			{
				heading: "What buyers should compare",
				paragraphs: [
					"Compare the community's rules and the freeway access before you compare floor plans. Many Murrieta homes are in an HOA. Parking, exterior rules, and amenities are part of the house. Older homes near historic downtown and newer homes in master plans do not show the same issues in an inspection.",
					"Then compare cities. Temecula is immediately south and has Old Town and wine country that Murrieta does not copy. Escondido is farther down Interstate 15 if you want to be inside San Diego County. An agent can keep the search inside one or two communities so you are not touring the entire valley for a single commute.",
				],
			},
			{
				heading: "What sellers should prepare",
				paragraphs: [
					"Name the community in the way buyers search, and have association information ready. Shoppers in this valley filter by neighborhood. A listing that could sit in any southwest Riverside tract is harder for the right buyer to trust.",
					"Use nearby sales inside that community when you talk about price. HomeFront does not publish a value on this page. Preparation is straightforward: repairs that affect how the home shows, a clear list of what conveys, and a plan for showings that respects the association's process where there is one.",
				],
			},
			{
				heading: "Military and VA notes",
				paragraphs: [
					"Murrieta is one of the farther cities on this site from Camp Pendleton. Some military households still live in the valley and commute south. That is a choice about the home and the drive, not a shortcut to the base. Oceanside, Vista, Bonsall, and Fallbrook are the closer North County options.",
					"VA financing is through a preferred lender. The VA and the lender decide eligibility, approval, and property fit, including association requirements when they apply. HomeFront helps with the home search and the purchase. This page is education, not a loan offer.",
				],
			},
		],
		faqs: [
			{
				question: "How is Murrieta different from Temecula?",
				answer:
					"Murrieta is the next city north, with its own downtown along Washington Avenue and the Interstate 15 / Interstate 215 split. Temecula has Old Town and wine country. Many people tour both, but they are not the same city.",
			},
			{
				question: "Are Greer Ranch, Bear Creek, and Mapleton the same kind of neighborhood?",
				answer:
					"They are all established Murrieta communities, and they are not the same streets or the same associations. Tour the specific one in the listing.",
			},
			{
				question: "Is French Valley inside Murrieta?",
				answer:
					"French Valley is a nearby unincorporated area to the east. Confirm whether a home is in the city of Murrieta or outside it before you compare services and commute.",
			},
			{
				question: "Does HomeFront finance the purchase?",
				answer:
					"No. Financing is through a preferred lender. The lender and, for VA benefits, the VA decide approval. HomeFront helps you buy or sell the home.",
			},
		],
	},
	escondido: {
		slug: "escondido",
		sections: [
			{
				heading: "Escondido as an inland city",
				paragraphs: [
					"Escondido is an incorporated city in inland San Diego County, east of the coast and large enough that one name covers several different places to live. Interstate 15 runs north-south through it. Highway 78 comes in from Vista and San Marcos and meets the city on the west and across the valley. It is not a coastal town and it is not next to Camp Pendleton.",
					"Buyers end up here when they want to stay in San Diego County, on a freeway, with a real downtown, without paying a coastal setting as the whole point of the house. Temecula and Murrieta are north on Interstate 15, across the county line. Vista and San Marcos are west on Highway 78.",
				],
			},
			{
				heading: "Downtown, valleys, and hills",
				paragraphs: [
					"Grand Avenue is downtown: a street you can walk, with its own blocks, separate from the freeway interchanges. Older neighborhoods around downtown and the Country Club area feel different from the tracts on the west side toward San Marcos. Felicita, to the south, and the Kit Carson area to the east are other parts of the city people use as landmarks.",
					"The edges change the search again. Hidden Meadows, to the north, is a hillier, more rural area that buyers often pair with Escondido even though much of it is outside the city. San Pasqual Valley, to the east and southeast, is agricultural and open, with the Safari Park as the landmark visitors know. West Escondido, toward El Norte and the San Marcos line, is a more everyday freeway commute. Ask which of those the listing actually is.",
				],
			},
			{
				heading: "Freeways, parkways, and the Sprinter",
				paragraphs: [
					"Interstate 15 is the trip north to the Riverside County line and south toward Rancho Bernardo and the rest of San Diego. Highway 78 is the trip west to San Marcos, Vista, and Oceanside. Valley Parkway and Bear Valley Parkway carry a lot of the in-city east-west movement once you leave the freeway.",
					"The Sprinter's inland end is the Escondido Transit Center, so rail to Vista and Oceanside is a real option for some commutes and not a substitute for a car for most households. If you will drive to the coast or to a job near Interstate 15, test that route on a weekday. A home that is \"near the 15\" on a map can still sit several signals away from the ramp.",
				],
			},
			{
				heading: "What buyers should sort out first",
				paragraphs: [
					"Pick a side of the city before you pick a floor plan. Downtown, west Escondido, the Country Club and Felicita areas, the east side, and the rural edges are different drives and different lots. Hillside homes and valley-floor homes do not have the same questions about grade, drainage, and brush.",
					"Compare Escondido with San Marcos and Vista if the Highway 78 commute is the point, and with Temecula only if you are willing to live in Riverside County and drive Interstate 15. An agent can keep tours inside the pocket that matches the job and the lot size instead of treating the whole city as one neighborhood.",
				],
			},
			{
				heading: "What sellers should prepare",
				paragraphs: [
					"Say where the home sits in plain language: downtown, west of the freeway, Felicita, the east valley, or a hillside edge. Escondido shoppers get lost in listings that could be anywhere along Interstate 15. Condition and a realistic repair list matter more when the buyer is comparing you with a newer tract in another part of town.",
					"Talk about price from nearby sales in the same area. HomeFront does not publish a value on this page. A local agent can help you decide what to fix and how to explain the lot, especially if the property is on a slope or near the rural edge.",
				],
			},
			{
				heading: "Military and VA notes",
				paragraphs: [
					"Escondido is an inland San Diego County base for a commute, not a gate town. A trip to Camp Pendleton is Highway 78 west to Oceanside or Interstate 15 north toward Highway 76, depending on the day and the gate. Households who need a short drive to the base usually look at Oceanside, Vista, Bonsall, or Fallbrook first.",
					"VA financing is through a preferred lender. The VA and the lender decide eligibility and approval. HomeFront helps you find the home and handle the purchase. This page is education, not a loan offer.",
				],
			},
		],
		faqs: [
			{
				question: "Is all of \"Escondido\" inside the city?",
				answer:
					"The city itself is incorporated and large. Areas people shop alongside it, including much of Hidden Meadows and the San Pasqual valley, can sit outside the city limits. Confirm the jurisdiction on the listing.",
			},
			{
				question: "Which roads should I drive before I write an offer?",
				answer:
					"Interstate 15, Highway 78, and the parkway you would actually use, such as Valley Parkway or Bear Valley Parkway. A weekday trip tells you more than a map.",
			},
			{
				question: "How does Escondido compare with Vista or Temecula?",
				answer:
					"Vista is west on Highway 78, closer to Oceanside. Temecula is north on Interstate 15, in Riverside County. Escondido stays in inland San Diego County with its own downtown on Grand Avenue.",
			},
			{
				question: "Who handles VA financing?",
				answer:
					"A preferred lender. The VA and the lender decide eligibility and approval. HomeFront's role is the home, not the loan decision.",
			},
		],
	},
};
