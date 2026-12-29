import {
	authorizeReportOwnerOptOut,
	reportOwnerCookieHeader,
	reportOwnerOptOutHtml,
} from "@/lib/reportOwner";

export const dynamic = "force-dynamic";

const ROBOTS = { "X-Robots-Tag": "noindex, nofollow, noarchive" };

function notFound() {
	return new Response("Not found", { status: 404, headers: { ...ROBOTS, "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
	const key = new URL(request.url).searchParams.get("key");
	if (!authorizeReportOwnerOptOut(key)) return notFound();
	return new Response(reportOwnerOptOutHtml(), {
		status: 200,
		headers: {
			...ROBOTS,
			"Content-Type": "text/html; charset=utf-8",
			"Cache-Control": "no-store",
			"Set-Cookie": reportOwnerCookieHeader(),
		},
	});
}
