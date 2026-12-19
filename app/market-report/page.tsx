import type { Metadata } from "next";
import { headers } from "next/headers";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import MarketReportView from "@/components/site/MarketReportView";
import MarketingPage from "@/components/site/MarketingPage";
import { resolveLocalListingsPlace } from "@/lib/localListings";
import { MARKET_REPORT_PERIOD, MARKET_REPORT_TITLE } from "@/lib/marketReport";
import { pageMeta } from "@/lib/pageMeta";
import "@/components/site/homeLuxury.css";

export const metadata: Metadata = pageMeta({
	title: `${MARKET_REPORT_TITLE} | HomeFront`,
	description: `${MARKET_REPORT_PERIOD} closed-sale medians for Fallbrook, Temecula, and Oceanside from HomeFront Realty Group.`,
	path: "/market-report",
});

export default async function MarketReportPage({
	searchParams,
}: {
	searchParams: Promise<{ city?: string | string[]; state?: string | string[] }>;
}) {
	const headerList = await headers();
	const params = await searchParams;
	const place = resolveLocalListingsPlace({
		queryCity: typeof params.city === "string" ? params.city : null,
		queryState: typeof params.state === "string" ? params.state : null,
		ipCity: headerList.get("x-vercel-ip-city"),
		ipState: headerList.get("x-vercel-ip-country-region"),
		fallback: false,
	});

	return (
		<MarketingPage overlay surface="navy">
			<ContactTrackingReady />
			<MarketReportView visitorCity={place?.city ?? null} visitorState={place?.state ?? null} />
		</MarketingPage>
	);
}
