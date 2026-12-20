import type { Metadata } from "next";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import MarketReportView from "@/components/site/MarketReportView";
import MarketingPage from "@/components/site/MarketingPage";
import { MARKET_REPORT_PERIOD, MARKET_REPORT_TITLE } from "@/lib/marketReport";
import { pageMeta } from "@/lib/pageMeta";
import "@/components/site/homeLuxury.css";

export const metadata: Metadata = pageMeta({
	title: `${MARKET_REPORT_TITLE} | HomeFront`,
	description: `${MARKET_REPORT_PERIOD} closed-sale medians for Fallbrook, Temecula, and Oceanside from HomeFront Realty Group.`,
	path: "/market-report",
});

export default function MarketReportPage() {
	return (
		<MarketingPage overlay surface="navy">
			<ContactTrackingReady />
			<MarketReportView />
		</MarketingPage>
	);
}
