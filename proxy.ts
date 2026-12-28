import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
	const response = NextResponse.next();
	const path = request.nextUrl.pathname;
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
	matcher: ["/report", "/report/:path*", "/r", "/r/:path*", "/market-analysis", "/market-analysis/:path*", "/api/reports/file/:path*"],
};
