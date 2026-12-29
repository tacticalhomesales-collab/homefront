import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
	HOME_VALUE_AB_COOKIE,
	homeValueAbCookieHeader,
	homeValueAbPath,
	resolveHomeValueAbVariant,
} from "@/lib/homeValueAb";

export function proxy(request: NextRequest) {
	const response = NextResponse.next();
	const path = request.nextUrl.pathname;
	if (homeValueAbPath(path)) {
		const variant = resolveHomeValueAbVariant({
			override: request.nextUrl.searchParams.get("hf_hv_ab"),
			cookie: request.cookies.get(HOME_VALUE_AB_COOKIE)?.value,
		});
		response.headers.append("Set-Cookie", homeValueAbCookieHeader(variant, request.nextUrl.protocol === "https:"));
	}
	if (
		path === "/report" ||
		path.startsWith("/report/") ||
		path === "/r" ||
		path.startsWith("/r/") ||
		path === "/market-analysis" ||
		path.startsWith("/market-analysis/") ||
		path.startsWith("/api/reports/file/")
	) {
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
	],
};
