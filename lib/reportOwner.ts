import { reportKeyMatches } from "@/lib/reportLinks";

export const REPORT_OWNER_COOKIE = "hf_owner";
export const REPORT_OWNER_COOKIE_VALUE = "1";
export const REPORT_OWNER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
export const REPORT_OWNER_OPTOUT_PATH = "/api/report-owner-optout";
export const REPORT_OWNER_OPTOUT_MESSAGE = "This device is now excluded from report view counts";

export function cookieHasOwnerOptOut(header: string | null | undefined): boolean {
	if (!header) return false;
	return header.split(";").some((part) => {
		const [name, ...rest] = part.trim().split("=");
		return name === REPORT_OWNER_COOKIE && rest.join("=") === REPORT_OWNER_COOKIE_VALUE;
	});
}

export function parseReportOwnerIps(value: string | null | undefined = process.env.REPORT_OWNER_IPS): string[] {
	return (value || "")
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);
}

export function normalizeOwnerIp(ip: string | null | undefined): string {
	const trimmed = (ip || "").trim();
	if (!trimmed) return "";
	return trimmed.toLowerCase().replace(/^::ffff:/, "");
}

export function ipIsReportOwner(ip: string | null | undefined, allowlist = parseReportOwnerIps()): boolean {
	const needle = normalizeOwnerIp(ip);
	if (!needle) return false;
	return allowlist.some((entry) => normalizeOwnerIp(entry) === needle);
}

export function isOwnerReportViewer(input: {
	cookieHeader?: string | null;
	ip?: string | null;
	ownerIps?: string | null;
}): boolean {
	if (cookieHasOwnerOptOut(input.cookieHeader)) return true;
	return ipIsReportOwner(input.ip, parseReportOwnerIps(input.ownerIps ?? process.env.REPORT_OWNER_IPS));
}

type ReportOwnerEnv = {
	REPORT_OWNER_OPTOUT_KEY?: string;
	REPORT_UPLOAD_KEY?: string;
};

function currentOwnerEnv(): ReportOwnerEnv {
	return {
		REPORT_OWNER_OPTOUT_KEY: process.env.REPORT_OWNER_OPTOUT_KEY,
		REPORT_UPLOAD_KEY: process.env.REPORT_UPLOAD_KEY,
	};
}

export function reportOwnerOptOutSecret(env: ReportOwnerEnv = currentOwnerEnv()): string {
	return (env.REPORT_OWNER_OPTOUT_KEY || env.REPORT_UPLOAD_KEY || "").trim();
}

export function authorizeReportOwnerOptOut(
	presented: string | null | undefined,
	env: ReportOwnerEnv = currentOwnerEnv(),
): boolean {
	const expected = reportOwnerOptOutSecret(env);
	const key = (presented || "").trim();
	if (!expected || !key) return false;
	return reportKeyMatches(key, expected);
}

export function reportOwnerCookieHeader(): string {
	return `${REPORT_OWNER_COOKIE}=${REPORT_OWNER_COOKIE_VALUE}; Max-Age=${REPORT_OWNER_COOKIE_MAX_AGE}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export function reportOwnerOptOutHtml(): string {
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="robots" content="noindex, nofollow, noarchive, nocache"/>
<title>${REPORT_OWNER_OPTOUT_MESSAGE}</title>
</head>
<body>
<p>${REPORT_OWNER_OPTOUT_MESSAGE}</p>
</body>
</html>`;
}
