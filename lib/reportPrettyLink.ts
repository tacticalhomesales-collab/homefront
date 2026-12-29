import { REPORT_PUBLIC_ORIGIN, splitReportAddress } from "@/lib/reportLinks";
import { expandStreetSuffix } from "@/lib/reportPreviewMeta";
import { REPORT_SHORT_CODE_LENGTH, isReportShortCode } from "@/lib/reportShortLink";

/** Single path segment: street addresses start with a digit, then slug, then the 8-char /r/ code. */
export const REPORT_PRETTY_SEGMENT_RE = /^[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/;
export const REPORT_PRETTY_PATH_RE = /^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/;
export const REPORT_PRETTY_PATH_HEADER = "x-hf-report-pretty-path";

const UNIT_TAIL_RE =
	/(?:\s*,)?\s+(?:(?:#|no\.?|unit|apt\.?|apartment|ste\.?|suite)\s*[A-Za-z0-9-]+|#\s*[A-Za-z0-9-]+)$/i;
const UNIT_HASH_RE = /#\s*[A-Za-z0-9-]+$/i;

export type ReportPrettyPathParts = {
	slug: string;
	code: string;
	path: string;
};

export function isReportPrettyPathname(pathname: string): boolean {
	const path = (pathname.split("?")[0] || "").split("#")[0] || "";
	return REPORT_PRETTY_PATH_RE.test(path);
}

export function parseReportPrettyPath(pathname: string): ReportPrettyPathParts | null {
	const raw = (pathname.split("?")[0] || "").split("#")[0] || "";
	const path = raw.length > 1 && raw.endsWith("/") ? raw.slice(0, -1) : raw;
	if (!REPORT_PRETTY_PATH_RE.test(path)) return null;
	const segment = path.slice(1);
	const code = segment.slice(-REPORT_SHORT_CODE_LENGTH);
	const slug = segment.slice(0, -(REPORT_SHORT_CODE_LENGTH + 1));
	if (!slug || !isReportShortCode(code)) return null;
	return { slug, code, path };
}

function stripStreetUnit(street: string): string {
	let value = street.trim();
	value = value.replace(UNIT_TAIL_RE, "").trim();
	value = value.replace(UNIT_HASH_RE, "").trim();
	return value;
}

/** Street-line slug used in `/<street-slug>-<code>` pretty report URLs. */
export function reportStreetSlug(propertyAddress: string | null | undefined): string {
	const street = splitReportAddress(propertyAddress || "").street.trim();
	if (!street) return "";
	const expanded = expandStreetSuffix(stripStreetUnit(street));
	return expanded
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export function reportPrettyPath(propertyAddress: string | null | undefined, code: string): string {
	const slug = reportStreetSlug(propertyAddress);
	return slug ? `/${slug}-${code}` : `/${code}`;
}

export function reportPrettyUrl(
	propertyAddress: string | null | undefined,
	code: string,
	origin = REPORT_PUBLIC_ORIGIN,
): string {
	return `${origin.replace(/\/$/, "")}${reportPrettyPath(propertyAddress, code)}`;
}

export function reportPrettySlugMatches(propertyAddress: string | null | undefined, slug: string): boolean {
	const expected = reportStreetSlug(propertyAddress);
	return Boolean(expected) && expected === slug;
}
