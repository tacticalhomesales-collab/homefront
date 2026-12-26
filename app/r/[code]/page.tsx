import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { isReportToken } from "@/lib/reportLinks";
import { currentReportPreviewOrigin } from "@/lib/reportPreviewOrigin";
import { reportPreviewMetadata } from "@/lib/reportPreviewMeta";
import {
	isLinkPreviewCrawler,
	isReportShortCode,
	reportPathWithQuery,
	uniquePrefixMatch,
} from "@/lib/reportShortLink";
import { getReportLinksByTokenPrefix } from "@/lib/reportStore";

export const dynamic = "force-dynamic";

async function resolveShortLink(code: string) {
	if (!isReportShortCode(code)) return null;
	try {
		const matches = await getReportLinksByTokenPrefix(code);
		const link = uniquePrefixMatch(matches);
		if (!link || link.revoked_at || !isReportToken(link.token)) return null;
		return link;
	} catch {
		return null;
	}
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ code: string }>;
}): Promise<Metadata> {
	const { code } = await params;
	const origin = await currentReportPreviewOrigin();
	const link = await resolveShortLink(code);
	if (!link) return reportPreviewMetadata({ origin });
	return reportPreviewMetadata({
		token: link.token,
		propertyAddress: link.property_address,
		origin,
	});
}

export default async function ReportShortLinkPage({
	params,
	searchParams,
}: {
	params: Promise<{ code: string }>;
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const { code } = await params;
	const query = await searchParams;
	const link = await resolveShortLink(code);
	if (!link) notFound();

	const destination = reportPathWithQuery(link.token, query);
	const headerStore = await headers();
	const previewCrawler = isLinkPreviewCrawler({
		userAgent: headerStore.get("user-agent"),
		secFetchMode: headerStore.get("sec-fetch-mode"),
	});

	if (!previewCrawler) redirect(destination);

	return (
		<main className="flex min-h-[100dvh] items-center bg-[#101c2e] px-4 text-white">
			<p className="mx-auto max-w-md text-center text-lg leading-relaxed">
				<a href={destination} className="underline underline-offset-2">
					Open your market analysis
				</a>
			</p>
			<script
				dangerouslySetInnerHTML={{
					__html: `location.replace(${JSON.stringify(destination)});`,
				}}
			/>
		</main>
	);
}
