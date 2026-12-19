import type { Metadata } from "next";
import { headers } from "next/headers";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import MarketReportView from "@/components/site/MarketReportView";
import MarketingPage from "@/components/site/MarketingPage";
import { MARKET_REPORT_PERIOD, MARKET_REPORT_TITLE } from "@/lib/marketReport";
import { pageMeta } from "@/lib/pageMeta";
import { visitorLocationFromHeaders } from "@/lib/visitorLocation";
import "@/components/site/homeLuxury.css";

export const metadata: Metadata = pageMeta({
	title: `${MARKET_REPORT_TITLE} | HomeFront`,
	description: `${MARKET_REPORT_PERIOD} closed-sale medians for Fallbrook, Temecula, and Oceanside from HomeFront Realty Group.`,
	path: "/market-report",
});

export default async function MarketReportPage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const visitor = visitorLocationFromHeaders(await headers(), await searchParams);
	return (
		<MarketingPage overlay surface="navy">
			<ContactTrackingReady />
			<MarketReportView visitor={visitor} />
		</MarketingPage>
	);
}
