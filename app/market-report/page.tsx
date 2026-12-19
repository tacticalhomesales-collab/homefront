import type { Metadata } from "next";
import { headers } from "next/headers";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import MarketReportView from "@/components/site/MarketReportView";
import MarketingPage from "@/components/site/MarketingPage";
import { consultationOfferHref } from "@/lib/consultationOffer";
import { MARKET_REPORT_PERIOD, MARKET_REPORT_TITLE } from "@/lib/marketReport";
import { pageMeta } from "@/lib/pageMeta";
import { isSearchCrawler, visitorLocationFromHeaders } from "@/lib/visitorLocation";
import "@/components/site/homeLuxury.css";

export const metadata: Metadata = pageMeta({
	title: `${MARKET_REPORT_TITLE} | HomeFront`,
	description: `${MARKET_REPORT_PERIOD} closed-sale medians for Fallbrook, Temecula, and Oceanside from HomeFront Realty Group.`,
	path: "/market-report",
});

function searchFromParams(params: Record<string, string | string[] | undefined>): string {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (typeof value === "string" && value) search.set(key, value);
		else if (Array.isArray(value) && value[0]) search.set(key, value[0]);
	}
	const query = search.toString();
	return query ? `?${query}` : "";
}

export default async function MarketReportPage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const headerList = await headers();
	const params = await searchParams;
	const visitor = isSearchCrawler(headerList.get("user-agent")) ? null : visitorLocationFromHeaders(headerList, params);
	return (
		<MarketingPage overlay surface="navy">
			<ContactTrackingReady />
			<MarketReportView visitor={visitor} estimateHref={consultationOfferHref("seller", searchFromParams(params))} />
		</MarketingPage>
	);
}
