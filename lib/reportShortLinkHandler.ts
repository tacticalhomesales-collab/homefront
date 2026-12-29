import { isReportToken, requestOrigin, type ReportLinkRow } from "@/lib/reportLinks";
import {
	REPORT_PRETTY_PATH_HEADER,
	parseReportPrettyPath,
	reportPrettySlugMatches,
} from "@/lib/reportPrettyLink";
import {
	REPORT_PREVIEW_DESCRIPTION,
	REPORT_PREVIEW_IMAGE_ALT,
	REPORT_PREVIEW_IMAGE_HEIGHT,
	REPORT_PREVIEW_IMAGE_PATH,
	REPORT_PREVIEW_IMAGE_WIDTH,
	reportPreviewTitle,
} from "@/lib/reportPreviewMeta";
import {
	isLinkPreviewCrawler,
	isReportShortCode,
	reportPathWithQuery,
	uniquePrefixMatch,
} from "@/lib/reportShortLink";

export const dynamic = "force-dynamic";

const ROBOTS = { "X-Robots-Tag": "noindex, nofollow, noarchive" };

export type ReportShortLinkLookup = (code: string) => Promise<ReportLinkRow | null>;

async function resolveShortLink(code: string) {
	if (!isReportShortCode(code)) return null;
	try {
		const { getReportLinksByTokenPrefix } = await import("@/lib/reportStore");
		const matches = await getReportLinksByTokenPrefix(code);
		const link = uniquePrefixMatch(matches);
		if (!link || link.revoked_at || !isReportToken(link.token)) return null;
		return link;
	} catch {
		return null;
	}
}

function escapeHtml(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function previewHtml(input: { title: string; canonicalUrl: string; imageUrl: string; destination: string }): string {
	const title = escapeHtml(input.title);
	const description = escapeHtml(REPORT_PREVIEW_DESCRIPTION);
	const canonicalUrl = escapeHtml(input.canonicalUrl);
	const imageUrl = escapeHtml(input.imageUrl);
	const destination = escapeHtml(input.destination);
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>${title}</title>
<meta name="description" content="${description}"/>
<meta name="robots" content="noindex, nofollow, noarchive, nocache"/>
<link rel="canonical" href="${canonicalUrl}"/>
<meta property="og:title" content="${title}"/>
<meta property="og:description" content="${description}"/>
<meta property="og:url" content="${canonicalUrl}"/>
<meta property="og:site_name" content="HomeFront"/>
<meta property="og:type" content="website"/>
<meta property="og:image" content="${imageUrl}"/>
<meta property="og:image:width" content="${REPORT_PREVIEW_IMAGE_WIDTH}"/>
<meta property="og:image:height" content="${REPORT_PREVIEW_IMAGE_HEIGHT}"/>
<meta property="og:image:alt" content="${escapeHtml(REPORT_PREVIEW_IMAGE_ALT)}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="${title}"/>
<meta name="twitter:description" content="${description}"/>
<meta name="twitter:image" content="${imageUrl}"/>
</head>
<body>
<p><a href="${destination}">Open your market analysis</a></p>
</body>
</html>`;
}

function prettyPartsFromRequest(request: Request, code: string) {
	const url = new URL(request.url);
	const fromUrl = parseReportPrettyPath(url.pathname);
	if (fromUrl) return fromUrl.code === code ? fromUrl : null;
	const header = request.headers.get(REPORT_PRETTY_PATH_HEADER);
	if (!header) return undefined;
	const fromHeader = parseReportPrettyPath(header);
	if (!fromHeader || fromHeader.code !== code) return null;
	return fromHeader;
}

function notFound() {
	return new Response("Not found", { status: 404, headers: ROBOTS });
}

export async function handleReportShortLinkRequest(
	request: Request,
	code: string,
	includeBody: boolean,
	lookup: ReportShortLinkLookup = resolveShortLink,
) {
	const pretty = prettyPartsFromRequest(request, code);
	if (pretty === null) return notFound();

	const link = await lookup(code);
	if (!link) return notFound();
	if (pretty && !reportPrettySlugMatches(link.property_address, pretty.slug)) return notFound();

	const url = new URL(request.url);
	const destinationPath = reportPathWithQuery(link.token, url.searchParams);
	const origin = requestOrigin(request);
	const destination = `${origin}${destinationPath}`;
	const crawler = isLinkPreviewCrawler({
		userAgent: request.headers.get("user-agent"),
		secFetchMode: request.headers.get("sec-fetch-mode"),
	});

	if (!crawler) {
		return new Response(null, {
			status: 307,
			headers: {
				...ROBOTS,
				Location: destination,
				"Cache-Control": "no-store",
			},
		});
	}

	const html = previewHtml({
		title: reportPreviewTitle(link.property_address),
		canonicalUrl: pretty ? `${origin}${pretty.path}` : `${origin}/report/${link.token}`,
		imageUrl: `${origin}${REPORT_PREVIEW_IMAGE_PATH}`,
		destination,
	});
	return new Response(includeBody ? html : null, {
		status: 200,
		headers: {
			...ROBOTS,
			"Content-Type": "text/html; charset=utf-8",
			"Cache-Control": "no-store",
		},
	});
}

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
	const { code } = await context.params;
	return handleReportShortLinkRequest(request, code, true);
}

export async function HEAD(request: Request, context: { params: Promise<{ code: string }> }) {
	const { code } = await context.params;
	return handleReportShortLinkRequest(request, code, false);
}
