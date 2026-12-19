/**
 * November 2026 North County closed-sales figures from HomeFront's
 * Social Media market check. City-wide medians and sold counts only.
 * Do not add YoY, days on market, inventory, or any figure not listed here.
 */
export const MARKET_REPORT_PERIOD = "November 2026";
export const MARKET_REPORT_TITLE = "North County Market Update";
export const MARKET_REPORT_EYEBROW = "HOMEFRONT REALTY GROUP";
export const MARKET_REPORT_SOURCE_NOTE =
	"Closed sales for November 2026. These are city-wide figures, not a price for any one home.";

export const MARKET_REPORT_CITIES = [
	{ id: "fallbrook", name: "Fallbrook", medianSalePrice: "$922,500", homesSold: 32 },
	{ id: "temecula", name: "Temecula", medianSalePrice: "$716,500", homesSold: 74 },
	{ id: "oceanside", name: "Oceanside", medianSalePrice: "$835,000", homesSold: 101 },
] as const;

export const MARKET_REPORT_COMMENTARY_TITLE = "What's happening in North County";

export const MARKET_REPORT_COMMENTARY = [
	"A city median is the middle sale price among homes that closed that month. It is a useful local snapshot, and it only tells part of the story.",
	"Lot size, condition, and upgrades can put one home well above or below that middle number. Coastal streets and inland neighborhoods also sell differently, even inside the same city.",
	"Sellers pricing a listing, and buyers comparing homes, get a clearer picture from recent sales on nearby streets than from the city-wide figure alone.",
] as const;

export const MARKET_REPORT_ESTIMATE_LABEL = "Get your free instant home estimate";
export const MARKET_REPORT_YOUR_AREA = "Your area";
export const MARKET_REPORT_CUSTOM_SUBMIT = "Get my report";
export const MARKET_REPORT_CUSTOM_THANKS = "Got it. We'll be in touch soon.";
export const MARKET_REPORT_SNAPSHOT_NOTE = "View our verified North County snapshot";
export const MARKET_REPORT_CUSTOM_SOURCE = "market_report_custom";
export const MARKET_REPORT_EXAMPLE_HEADING = "Recent Example: North County Market Update";

export function customMarketAnalysisTitle(city: string): string {
	return `${city} Market Analysis`;
}

export function customMarketAnalysisSubtitle(city: string, state: string): string {
	return `Custom market report for ${city}, ${state} — prepared by our team.`;
}

export function orderedMarketReportCities(visitorCity?: string | null) {
	const cities = [...MARKET_REPORT_CITIES];
	if (!visitorCity) return cities;
	const key = visitorCity.trim().toLowerCase();
	const index = cities.findIndex((city) => city.name.toLowerCase() === key);
	if (index <= 0) return cities;
	const [match] = cities.splice(index, 1);
	return [match, ...cities];
}

export function marketReportCopy(): string {
	return [
		MARKET_REPORT_PERIOD,
		MARKET_REPORT_TITLE,
		MARKET_REPORT_EYEBROW,
		MARKET_REPORT_SOURCE_NOTE,
		MARKET_REPORT_COMMENTARY_TITLE,
		...MARKET_REPORT_COMMENTARY,
		MARKET_REPORT_ESTIMATE_LABEL,
		MARKET_REPORT_YOUR_AREA,
		MARKET_REPORT_CUSTOM_SUBMIT,
		MARKET_REPORT_CUSTOM_THANKS,
		MARKET_REPORT_SNAPSHOT_NOTE,
		MARKET_REPORT_EXAMPLE_HEADING,
		...MARKET_REPORT_CITIES.flatMap((city) => [city.name, city.medianSalePrice, String(city.homesSold)]),
	].join("\n");
}
