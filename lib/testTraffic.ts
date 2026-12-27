export type TestTrafficInput = {
	hfTest?: unknown;
	requestUrl?: string | null;
	pageUrl?: string | null;
	referer?: string | null;
	origin?: string | null;
	host?: string | null;
	cookieHeader?: string | null;
	userAgent?: string | null;
	vercelEnv?: string | null;
	address?: string | null;
	storedTest?: boolean;
};

const AUTOMATION_UA_RE = /headlesschrome|playwright|puppeteer|lighthouse/i;

export function isHfTestFlag(value: unknown): boolean {
	return value === 1 || value === "1" || value === true || value === "true";
}

export function urlHasHfTest(value: string | null | undefined): boolean {
	if (!value) return false;
	try {
		const url = value.includes("://") ? new URL(value) : new URL(value, "https://local.invalid");
		return url.searchParams.get("hf_test") === "1";
	} catch {
		return /(?:^|[?&])hf_test=1(?:&|$)/.test(value);
	}
}

export function cookieHasHfTest(header: string | null | undefined): boolean {
	if (!header) return false;
	return header.split(";").some((part) => {
		const [name, ...rest] = part.trim().split("=");
		return name === "hf_test" && rest.join("=") === "1";
	});
}

export function isAutomationUserAgent(userAgent: string | null | undefined): boolean {
	return AUTOMATION_UA_RE.test(userAgent || "");
}

export function isPreviewHost(value: string | null | undefined): boolean {
	if (!value) return false;
	const raw = value.trim().toLowerCase();
	if (!raw) return false;
	let host = raw;
	try {
		host = raw.includes("://") ? new URL(raw).hostname : raw.split("/")[0] || raw;
	} catch {
		host = raw.split("/")[0] || raw;
	}
	host = host.replace(/:\d+$/, "");
	if (host.endsWith(".vercel.app") || host === "vercel.app") return true;
	return host === "preview" || host.includes(".preview.");
}

export function normalizeTestAddress(address: string): string {
	return address
		.trim()
		.toLowerCase()
		.replace(/[.,#]/g, " ")
		.replace(/\s+/g, " ")
		.replace(/\bdrive\b/g, "dr")
		.replace(/\bstreet\b/g, "st")
		.replace(/\broad\b/g, "rd")
		.replace(/\bavenue\b/g, "ave")
		.trim();
}

/** Kienan's home. He said 4657 is always a test. */
export function isSilentKnollTestAddress(address: string | null | undefined): boolean {
	if (!address) return false;
	const key = normalizeTestAddress(address);
	return /\b4657\b/.test(key) && key.includes("silent knoll");
}

export function isTestTraffic(input: TestTrafficInput = {}): boolean {
	if (input.storedTest) return true;
	if (isHfTestFlag(input.hfTest)) return true;
	if (urlHasHfTest(input.requestUrl) || urlHasHfTest(input.pageUrl) || urlHasHfTest(input.referer)) return true;
	if (cookieHasHfTest(input.cookieHeader)) return true;
	const env = (input.vercelEnv || "").trim();
	if (env && env !== "production") return true;
	if (isPreviewHost(input.requestUrl) || isPreviewHost(input.pageUrl) || isPreviewHost(input.origin) || isPreviewHost(input.host) || isPreviewHost(input.referer)) {
		return true;
	}
	if (isAutomationUserAgent(input.userAgent)) return true;
	if (isSilentKnollTestAddress(input.address)) return true;
	return false;
}

export function testTrafficFromRequest(
	req: Request,
	extra: Omit<TestTrafficInput, "requestUrl" | "cookieHeader" | "userAgent" | "host" | "origin" | "referer" | "vercelEnv"> & {
		vercelEnv?: string | null;
	} = {},
): boolean {
	return isTestTraffic({
		...extra,
		requestUrl: req.url,
		cookieHeader: req.headers.get("cookie"),
		userAgent: req.headers.get("user-agent"),
		host: req.headers.get("x-forwarded-host") || req.headers.get("host"),
		origin: req.headers.get("origin"),
		referer: req.headers.get("referer"),
		vercelEnv: extra.vercelEnv ?? process.env.VERCEL_ENV,
	});
}

export function alertsAllowedInThisEnv(vercelEnv: string | null | undefined = process.env.VERCEL_ENV): boolean {
	const env = (vercelEnv || "").trim();
	return !env || env === "production";
}
