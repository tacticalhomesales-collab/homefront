import { headers } from "next/headers";
import { notFound } from "next/navigation";
import ReportViewBeacon from "@/components/report/ReportViewBeacon";
import {
	REPORT_PHONE_DISPLAY,
	REPORT_PHONE_SMS,
	REPORT_PHONE_TEL,
	REPORT_PREPARED_BY,
	clipHeader,
	isBotUserAgent,
	isReportToken,
	urlHasHfTest,
} from "@/lib/reportLinks";
import { getReportLinkByToken, insertReportView } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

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
	try {
		await insertReportView({
			report_link_id: link.id,
			ip,
			user_agent: userAgent,
			referrer,
			is_bot: isBotUserAgent(userAgent),
			is_test: isTest,
			source: "page_get",
		});
	} catch (error) {
		console.error("[reports] page get log failed", error instanceof Error ? error.name : "Error");
	}

	const fileSrc = `/api/reports/file/${encodeURIComponent(token)}`;
	const downloadHref = `${fileSrc}?download=1`;

	return (
		<main className="min-h-[100dvh] bg-[#101c2e] px-4 py-6 text-white">
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
				<header className="rounded-2xl border border-[#2b4568] bg-[#172840] px-4 py-5">
					<p className="text-sm font-semibold tracking-wide text-[#38bdf8]">HomeFront Realty Group</p>
					<h1 className="mt-1 text-[28px] font-bold leading-tight text-white">Your Market Analysis</h1>
					<p className="mt-3 text-lg font-semibold text-[#fbbf24]">{link.property_address}</p>
					<p className="mt-3 text-sm leading-relaxed text-slate-200">{REPORT_PREPARED_BY}</p>
				</header>

				<section className="overflow-hidden rounded-2xl border border-[#2b4568] bg-[#172840]">
					<iframe title="Market analysis PDF" src={fileSrc} className="h-[70dvh] min-h-[420px] w-full bg-white" />
				</section>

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
			</div>
			<ReportViewBeacon token={token} isTest={isTest} />
		</main>
	);
}
