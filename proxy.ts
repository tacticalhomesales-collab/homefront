import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
	HOME_VALUE_AB_COOKIE,
	homeValueAbCookieHeader,
	homeValueAbPath,
	resolveHomeValueAbVariant,
} from "@/lib/homeValueAb";
import { isPrivateReportPath } from "@/lib/reportLinks";
import { REPORT_PRETTY_PATH_HEADER, parseReportPrettyPath } from "@/lib/reportPrettyLink";

export function proxy(request: NextRequest) {
	const path = request.nextUrl.pathname;
	const pretty = parseReportPrettyPath(path);
	if (pretty) {
		const url = request.nextUrl.clone();
		url.pathname = `/r/${pretty.code}`;
		const requestHeaders = new Headers(request.headers);
		requestHeaders.set(REPORT_PRETTY_PATH_HEADER, pretty.path);
		const rewritten = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
		rewritten.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
		return rewritten;
	}

	const response = NextResponse.next();
	if (homeValueAbPath(path)) {
		const variant = resolveHomeValueAbVariant({
			override: request.nextUrl.searchParams.get("hf_hv_ab"),
			cookie: request.cookies.get(HOME_VALUE_AB_COOKIE)?.value,
		});
		response.headers.append("Set-Cookie", homeValueAbCookieHeader(variant, request.nextUrl.protocol === "https:"));
	}
	if (isPrivateReportPath(path) || path.startsWith("/api/reports/file/")) {
		response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
	}
	return response;
}

export const config = {
	matcher: [
		"/report",
		"/report/:path*",
		"/r",
		"/r/:path*",
		"/market-analysis",
		"/market-analysis/:path*",
		"/api/reports/file/:path*",
		"/sell",
		"/consultation",
		"/:prettyPath([0-9][a-z0-9-]*-[A-Za-z0-9_-]{8})",
	],
};
