import { REPORT_PUBLIC_ORIGIN, isReportToken } from "@/lib/reportLinks";

export const REPORT_SHORT_CODE_LENGTH = 8;
export const REPORT_SHORT_CODE_RE = /^[A-Za-z0-9_-]{8}$/;

const PREVIEW_CRAWLER_UA_RE =
	/facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|whatsapp|telegrambot|applebot|imessage|embedly|skypeuripreview|pinterest|redditbot|googlebot|bingbot|preview|meta-externalagent|meta-externalfetcher|vkshare|outbrain|nuzzel|bitlybot|quora link preview|android.*messages|google-pagerenderer|iframely|opengraph/i;

export function isReportShortCode(value: string): boolean {
	return REPORT_SHORT_CODE_RE.test(value);
}

export function reportShortCode(token: string): string {
	return token.slice(0, REPORT_SHORT_CODE_LENGTH);
}

export function reportShortPath(token: string): string {
	return `/r/${reportShortCode(token)}`;
}

export function reportShortUrl(token: string, origin = REPORT_PUBLIC_ORIGIN): string {
	return `${origin.replace(/\/$/, "")}${reportShortPath(token)}`;
}

/** Escape LIKE wildcards so `_` and `%` in base64url tokens stay literal. */
export function escapeLikePrefix(value: string): string {
	return value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

export function reportTokenPrefixPattern(code: string): string {
	return `${escapeLikePrefix(code)}%`;
}

export function uniquePrefixMatch<T>(rows: T[]): T | null {
	return rows.length === 1 ? (rows[0] ?? null) : null;
}

export function reportPathWithQuery(
	token: string,
	searchParams: Record<string, string | string[] | undefined> | URLSearchParams,
): string {
	const query = new URLSearchParams();
	if (searchParams instanceof URLSearchParams) {
		searchParams.forEach((value, key) => {
			query.append(key, value);
		});
	} else {
		for (const [key, value] of Object.entries(searchParams)) {
			if (typeof value === "string") query.append(key, value);
			else if (Array.isArray(value)) {
				for (const item of value) query.append(key, item);
			}
		}
	}
	const encoded = query.toString();
	const path = `/report/${token}`;
	return encoded ? `${path}?${encoded}` : path;
}

export function isLinkPreviewCrawler(input: {
	userAgent?: string | null;
	secFetchMode?: string | null;
}): boolean {
	const userAgent = (input.userAgent || "").trim();
	if (!userAgent) return true;
	if (PREVIEW_CRAWLER_UA_RE.test(userAgent)) return true;
	// Browser navigations send Sec-Fetch-Mode: navigate. iMessage and other
	// preview fetchers often omit it, so serve OG tags instead of a 307.
	const mode = (input.secFetchMode || "").trim().toLowerCase();
	return mode !== "navigate";
}

export function tokenCharsetIsUrlSafe(token: string): boolean {
	return isReportToken(token) && /^[A-Za-z0-9_-]+$/.test(token);
}
