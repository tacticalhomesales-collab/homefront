import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import ReportEngagementTracker from "@/components/report/ReportEngagementTracker";
import ReportPdfViewer from "@/components/report/ReportPdfViewer";
import ReportViewBeacon from "@/components/report/ReportViewBeacon";
import {
	REPORT_PHONE_DISPLAY,
	REPORT_PHONE_SMS,
	REPORT_PHONE_TEL,
	REPORT_PREPARED_BY,
	clipHeader,
	isBotUserAgent,
	isReportToken,
	splitReportAddress,
	urlHasHfTest,
} from "@/lib/reportLinks";
import { currentReportPreviewOrigin } from "@/lib/reportPreviewOrigin";
import { reportPreviewMetadata } from "@/lib/reportPreviewMeta";
import { getReportLinkByToken, insertReportView } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ token: string }>;
}): Promise<Metadata> {
	const { token } = await params;
	const origin = await currentReportPreviewOrigin();
	if (!isReportToken(token)) return reportPreviewMetadata({ origin });
	try {
		const link = await getReportLinkByToken(token);
		if (!link || link.revoked_at) return reportPreviewMetadata({ origin });
		return reportPreviewMetadata({
			token: link.token,
			propertyAddress: link.property_address,
			origin,
		});
	} catch {
		return reportPreviewMetadata({ origin });
	}
}

export default async function ReportPage({
	params,
	searchParams,
}: {
	params: Promise<{ token: string }>;
	searchParams: Promise<{ hf_test?: string }>;
}) {
	const { token } = await params;
	const query = await searchParams;
	if (!isReportToken(token)) notFound();

	let link;
	try {
		link = await getReportLinkByToken(token);
	} catch {
		notFound();
	}
	if (!link || link.revoked_at) notFound();

	const headerStore = await headers();
	const userAgent = clipHeader(headerStore.get("user-agent"), 500);
	const referrer = clipHeader(headerStore.get("referer"), 500);
	const forwarded = headerStore.get("x-forwarded-for");
	const ip = forwarded?.split(",")[0]?.trim().slice(0, 80) || headerStore.get("x-real-ip")?.trim().slice(0, 80) || null;
	const isTest = query.hf_test === "1" || urlHasHfTest(referrer);
	const isBot = isBotUserAgent(userAgent);
	let reportViewId: string | null = null;
	try {
		reportViewId = await insertReportView({
			report_link_id: link.id,
			ip,
			user_agent: userAgent,
			referrer,
			is_bot: isBot,
			is_test: isTest,
			source: "page_get",
		});
	} catch (error) {
		console.error("[reports] page get log failed", error instanceof Error ? error.name : "Error");
	}

	const fileSrc = `/api/reports/file/${encodeURIComponent(token)}`;
	const downloadHref = `${fileSrc}?download=1`;
	const address = splitReportAddress(link.property_address);

	return (
		<main className="min-h-[100dvh] bg-[#101c2e] px-4 pt-4 pb-24 text-white">
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
				<header className="flex items-center gap-2 px-0.5 pb-1 sm:gap-3">
					{/* Full document navigation leaves the pdf.js viewer without a client-side transition. */}
					{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
					<a href="/" aria-label="HomeFront homepage" className="shrink-0">
						<img
							src="/homefront-badge.png"
							alt="HomeFront"
							width={40}
							height={36}
							className="h-9 w-9 shrink-0 object-contain"
						/>
					</a>
					<div className="min-w-0 flex-1">
						<p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fbbf24]">Market Analysis</p>
						<h1 className="mt-0.5 break-words text-[21px] font-semibold leading-snug text-white">{address.street}</h1>
						{address.locality ? (
							<p className="mt-0.5 break-words text-[13px] leading-snug text-slate-400">{address.locality}</p>
						) : null}
					</div>
					{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
					<a
						href="/"
						className="ml-auto shrink-0 rounded-full border border-[#38bdf8]/60 bg-[#172840] px-3 py-1.5 text-xs font-semibold text-[#38bdf8] whitespace-nowrap"
					>
						Home
					</a>
				</header>

				<ReportPdfViewer src={fileSrc} />

				<a
					href={downloadHref}
					className="flex min-h-14 items-center justify-center rounded-full bg-[#38bdf8] px-5 text-lg font-bold text-[#101c2e]"
				>
					Download PDF
				</a>

				<section className="rounded-2xl border border-[#2b4568] bg-[#172840] px-4 py-5">
					<p className="text-base font-semibold text-white">Questions? Call or text {REPORT_PHONE_DISPLAY}</p>
					<div className="mt-3 grid grid-cols-2 gap-3">
						<a
							href={REPORT_PHONE_TEL}
							className="flex min-h-12 items-center justify-center rounded-full bg-[#fbbf24] px-4 text-base font-bold text-[#101c2e]"
						>
							Call
						</a>
						<a
							href={REPORT_PHONE_SMS}
							className="flex min-h-12 items-center justify-center rounded-full border border-[#38bdf8] px-4 text-base font-bold text-[#38bdf8]"
						>
							Text
						</a>
					</div>
				</section>

				<footer className="px-2 pb-3 pt-1">
					<p className="text-center text-[11px] leading-relaxed text-slate-400">
						{REPORT_PREPARED_BY.split(" · ").map((part, index) => (
							<span key={part}>
								{index > 0 ? " · " : ""}
								<span className="whitespace-nowrap">{part}</span>
							</span>
						))}
					</p>
				</footer>
			</div>
			<ReportViewBeacon token={token} isTest={isTest} />
			{reportViewId && !isTest && !isBot ? (
				<ReportEngagementTracker token={token} viewId={reportViewId} isTest={isTest} />
			) : null}
			<div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#2b4568] bg-[#101c2e]/95 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur">
				<div className="mx-auto grid w-full max-w-3xl grid-cols-2 gap-3">
					<a
						href={REPORT_PHONE_SMS}
						className="flex min-h-11 items-center justify-center rounded-full bg-[#fbbf24] px-4 text-sm font-bold text-[#101c2e]"
					>
						Text us
					</a>
					<a
						href={REPORT_PHONE_TEL}
						className="flex min-h-11 items-center justify-center rounded-full border border-[#38bdf8] bg-[#172840] px-4 text-sm font-bold text-[#38bdf8]"
					>
						Call
					</a>
				</div>
			</div>
		</main>
	);
}
