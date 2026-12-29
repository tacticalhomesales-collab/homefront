import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ReportLinkRow } from "./reportLinks";
import {
	REPORT_PRETTY_PATH_HEADER,
	REPORT_PRETTY_PATH_RE,
	REPORT_PRETTY_SEGMENT_RE,
	isReportPrettyPathname,
	parseReportPrettyPath,
	reportPrettyPath,
	reportPrettySlugMatches,
	reportPrettyUrl,
	reportStreetSlug,
} from "./reportPrettyLink";
import { handleReportShortLinkRequest } from "./reportShortLinkHandler";

assert.equal(reportStreetSlug("415 9th St, Coronado, CA 92118"), "415-9th-street");
assert.equal(reportPrettyPath("415 9th St, Coronado, CA 92118", "td6uyhwl"), "/415-9th-street-td6uyhwl");
assert.equal(
	reportPrettyUrl("415 9th St, Coronado, CA 92118", "td6uyhwl"),
	"https://www.thehomefront.ai/415-9th-street-td6uyhwl",
);
assert.equal(reportStreetSlug("12 Oak Ct., Fallbrook, CA"), "12-oak-court");
assert.equal(reportStreetSlug("37548 Coffeeberry Ct, Murrieta, CA 92563"), "37548-coffeeberry-court");
assert.equal(reportStreetSlug("88 Palm Ln, Vista, CA"), "88-palm-lane");
assert.equal(reportStreetSlug("4018 Lonnie Dr, Riverside, CA 92503"), "4018-lonnie-drive");
assert.equal(reportStreetSlug("55 Main Ave, Vista, CA"), "55-main-avenue");
assert.equal(reportStreetSlug("9 Pine Rd, Bonsall, CA"), "9-pine-road");
assert.equal(reportStreetSlug("100 Sunset Blvd, Oceanside, CA"), "100-sunset-boulevard");
assert.equal(reportStreetSlug("1234 Sample Ridge Way, Fallbrook, CA (TEST)"), "1234-sample-ridge-way");
assert.equal(reportStreetSlug("4018 Lonnie St, Riverside, CA 92503"), "4018-lonnie-street");
assert.equal(reportStreetSlug("415 9th St #12, Coronado, CA 92118"), "415-9th-street");
assert.equal(reportStreetSlug("415 9th Street Unit 4, Coronado, CA"), "415-9th-street");
assert.equal(reportStreetSlug("415 9th St, Unit 4, Coronado, CA"), "415-9th-street");
assert.equal(reportStreetSlug("22-A Ocean Ave., Encinitas, CA"), "22-a-ocean-avenue");
assert.equal(reportStreetSlug("100 N. Main St."), "100-n-main-street");
assert.equal(reportPrettyPath("415 9th St, Coronado, CA 92118", "fZUW4x_n"), "/415-9th-street-fZUW4x_n");
assert.equal(reportPrettySlugMatches("415 9th St, Coronado, CA 92118", "415-9th-street"), true);
assert.equal(reportPrettySlugMatches("415 9th St, Coronado, CA 92118", "416-9th-street"), false);

assert.equal(REPORT_PRETTY_SEGMENT_RE.test("415-9th-street-td6uyhwl"), true);
assert.equal(REPORT_PRETTY_PATH_RE.test("/415-9th-street-td6uyhwl"), true);
assert.equal(isReportPrettyPathname("/415-9th-street-td6uyhwl"), true);
assert.equal(isReportPrettyPathname("/415-9th-street-fZUW4x_n"), true);
assert.equal(REPORT_PRETTY_SEGMENT_RE.test("sell"), false);
assert.equal(REPORT_PRETTY_SEGMENT_RE.test("415-9th-street"), false);
assert.equal(REPORT_PRETTY_SEGMENT_RE.test("r/td6uyhwl"), false);
assert.equal(REPORT_PRETTY_SEGMENT_RE.test("market-analysis-td6uyhwl"), false);
assert.equal(REPORT_PRETTY_PATH_RE.test("/sell"), false);
assert.equal(REPORT_PRETTY_PATH_RE.test("/"), false);
assert.equal(REPORT_PRETTY_PATH_RE.test("/r/td6uyhwl"), false);
assert.deepEqual(parseReportPrettyPath("/415-9th-street-td6uyhwl"), {
	slug: "415-9th-street",
	code: "td6uyhwl",
	path: "/415-9th-street-td6uyhwl",
});
assert.equal(parseReportPrettyPath("/416-9th-street-td6uyhwl")?.slug, "416-9th-street");
assert.equal(parseReportPrettyPath("/sell"), null);

const root = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.join(root, "../app");
const publicDir = path.join(root, "../public");
const topLevel = [
	...readdirSync(appDir),
	...readdirSync(publicDir),
	"favicon.ico",
	"robots.txt",
	"sitemap.xml",
	"info",
	"home-value",
	"buy",
	"pcs",
	"privacy",
	"reviews",
];
for (const name of topLevel) {
	const segment = name.replace(/^\//, "");
	if (!segment || segment.startsWith(".") || segment.startsWith("_") || segment.startsWith("(")) continue;
	assert.equal(
		REPORT_PRETTY_SEGMENT_RE.test(segment),
		false,
		`top-level route or file "${segment}" matches the pretty report URL pattern`,
	);
}

const proxySource = readFileSync(path.join(root, "../proxy.ts"), "utf8");
assert.equal(proxySource.includes("parseReportPrettyPath"), true);
assert.equal(proxySource.includes("`/r/${pretty.code}`"), true);
assert.equal(proxySource.includes("NextResponse.rewrite"), true);
assert.equal(proxySource.includes("/:prettyPath([0-9][a-z0-9-]*-[A-Za-z0-9_-]{8})"), true);
assert.equal(proxySource.includes("app/["), false);

const shortRoute = readFileSync(path.join(root, "../app/r/[code]/route.ts"), "utf8");
assert.equal(shortRoute.includes('export { GET, HEAD } from "@/lib/reportShortLinkHandler"'), true);
assert.equal(readdirSync(appDir).includes("[pretty]"), false);
assert.equal(readdirSync(appDir).includes("[slug]"), false);

const api = readFileSync(path.join(root, "../app/api/reports/route.ts"), "utf8");
const lookupApi = readFileSync(path.join(root, "../app/api/reports/[id]/route.ts"), "utf8");
assert.equal(api.includes("pretty_url: reportPrettyUrl"), true);
assert.equal(api.includes("shortUrl: reportShortUrl"), true);
assert.equal(lookupApi.includes("pretty_url: reportPrettyUrl"), true);

const token = "td6uyhwlxxxxxxxxxxxxxxxxxxxxxxxxxxx";
const link: ReportLinkRow = {
	id: "11111111-1111-4111-8111-111111111111",
	token,
	lead_id: null,
	lead_name: "Test Lead",
	property_address: "415 9th St, Coronado, CA 92118",
	lead_email: null,
	storage_path: "x.pdf",
	created_at: "2026-12-29T00:00:00.000Z",
	created_by: "test",
	revoked_at: null,
	first_viewed_at: null,
	view_count: 0,
	last_alerted_at: null,
};

async function lookup(code: string) {
	return code === "td6uyhwl" ? link : null;
}

const crawlerHeaders = {
	"user-agent": "facebookexternalhit/1.1",
	host: "www.thehomefront.ai",
};

async function runHandlerTests() {
	const mismatch = await handleReportShortLinkRequest(
		new Request("https://www.thehomefront.ai/r/td6uyhwl", {
			headers: { ...crawlerHeaders, [REPORT_PRETTY_PATH_HEADER]: "/416-9th-street-td6uyhwl" },
		}),
		"td6uyhwl",
		true,
		lookup,
	);
	assert.equal(mismatch.status, 404);
	assert.equal(await mismatch.text(), "Not found");

	const unknown = await handleReportShortLinkRequest(
		new Request("https://www.thehomefront.ai/r/zzzzzzzz", {
			headers: { ...crawlerHeaders, [REPORT_PRETTY_PATH_HEADER]: "/415-9th-street-zzzzzzzz" },
		}),
		"zzzzzzzz",
		true,
		lookup,
	);
	assert.equal(unknown.status, 404);

	const revoked = await handleReportShortLinkRequest(
		new Request("https://www.thehomefront.ai/r/td6uyhwl", {
			headers: { ...crawlerHeaders, [REPORT_PRETTY_PATH_HEADER]: "/415-9th-street-td6uyhwl" },
		}),
		"td6uyhwl",
		true,
		async () => null,
	);
	assert.equal(revoked.status, 404);

	const preview = await handleReportShortLinkRequest(
		new Request("https://www.thehomefront.ai/r/td6uyhwl", {
			headers: { ...crawlerHeaders, [REPORT_PRETTY_PATH_HEADER]: "/415-9th-street-td6uyhwl" },
		}),
		"td6uyhwl",
		true,
		lookup,
	);
	assert.equal(preview.status, 200);
	const previewHtml = await preview.text();
	assert.equal(previewHtml.includes("<title>415 9th Street</title>"), true);
	assert.equal(previewHtml.includes('property="og:title" content="415 9th Street"'), true);
	assert.equal(previewHtml.includes('name="twitter:title" content="415 9th Street"'), true);
	assert.equal(previewHtml.includes('property="og:url" content="https://www.thehomefront.ai/415-9th-street-td6uyhwl"'), true);
	assert.equal(previewHtml.includes('rel="canonical" href="https://www.thehomefront.ai/415-9th-street-td6uyhwl"'), true);
	assert.equal(previewHtml.includes("noindex, nofollow, noarchive"), true);
	assert.equal(previewHtml.includes("/photos/team-four-og-1200x630.jpg"), true);
	assert.equal(previewHtml.includes("HomeFront Realty Group · Stemmerman Realty Group"), true);
	assert.equal(preview.headers.get("X-Robots-Tag"), "noindex, nofollow, noarchive");

	const shortPreview = await handleReportShortLinkRequest(
		new Request("https://www.thehomefront.ai/r/td6uyhwl", { headers: crawlerHeaders }),
		"td6uyhwl",
		true,
		lookup,
	);
	const shortHtml = await shortPreview.text();
	assert.equal(shortHtml.includes(`https://www.thehomefront.ai/report/${token}`), true);
	assert.equal(shortHtml.includes("/415-9th-street-td6uyhwl"), false);

	const visitor = await handleReportShortLinkRequest(
		new Request("https://www.thehomefront.ai/r/td6uyhwl?hf_test=1", {
			headers: {
				"user-agent":
					"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
				"sec-fetch-mode": "navigate",
				accept: "text/html",
				host: "www.thehomefront.ai",
				[REPORT_PRETTY_PATH_HEADER]: "/415-9th-street-td6uyhwl",
			},
		}),
		"td6uyhwl",
		true,
		lookup,
	);
	assert.equal(visitor.status, 307);
	assert.equal(visitor.headers.get("Location"), `https://www.thehomefront.ai/report/${token}?hf_test=1`);
}

runHandlerTests()
	.then(() => {
		console.log("reportPrettyLink tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
