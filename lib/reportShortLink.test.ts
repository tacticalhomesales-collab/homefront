import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { newReportToken } from "./reportLinks";
import {
	escapeLikePrefix,
	isLinkPreviewCrawler,
	isReportShortCode,
	reportPathWithQuery,
	reportShortCode,
	reportShortUrl,
	reportTokenPrefixPattern,
	tokenCharsetIsUrlSafe,
	uniquePrefixMatch,
} from "./reportShortLink";

const token = "fZUW4x_nxHxRFk642ih3-XsCRg5yZYRm-Db_EKiyHrU";
assert.equal(tokenCharsetIsUrlSafe(token), true);
assert.equal(reportShortCode(token), "fZUW4x_n");
assert.equal(isReportShortCode("fZUW4x_n"), true);
assert.equal(isReportShortCode("short"), false);
assert.equal(isReportShortCode("fZUW4x_n/"), false);
assert.equal(reportShortUrl(token), "https://www.thehomefront.ai/r/fZUW4x_n");
assert.equal(reportShortUrl(token, "https://preview.example/"), "https://preview.example/r/fZUW4x_n");

const generated = newReportToken();
assert.equal(tokenCharsetIsUrlSafe(generated), true);
assert.equal(isReportShortCode(reportShortCode(generated)), true);

assert.equal(escapeLikePrefix("fZUW4x_n"), "fZUW4x\\_n");
assert.equal(reportTokenPrefixPattern("fZUW4x_n"), "fZUW4x\\_n%");
assert.equal(uniquePrefixMatch(["only"]), "only");
assert.equal(uniquePrefixMatch([]), null);
assert.equal(uniquePrefixMatch(["a", "b"]), null);

assert.equal(reportPathWithQuery(token, { hf_test: "1" }), `/report/${token}?hf_test=1`);
assert.equal(reportPathWithQuery(token, {}), `/report/${token}`);
assert.equal(
	reportPathWithQuery(token, new URLSearchParams("hf_test=1&utm_source=sms")),
	`/report/${token}?hf_test=1&utm_source=sms`,
);

assert.equal(
	isLinkPreviewCrawler({
		userAgent: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
		secFetchMode: "navigate",
	}),
	true,
);
assert.equal(
	isLinkPreviewCrawler({
		userAgent:
			"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0",
	}),
	true,
);
assert.equal(
	isLinkPreviewCrawler({
		userAgent:
			"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
		secFetchMode: "navigate",
	}),
	false,
);
assert.equal(
	isLinkPreviewCrawler({
		userAgent:
			"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
	}),
	true,
);

const root = path.dirname(fileURLToPath(import.meta.url));
const api = readFileSync(path.join(root, "../app/api/reports/route.ts"), "utf8");
assert.equal(api.includes("shortUrl: reportShortUrl"), true);
assert.equal(api.includes("pretty_url: reportPrettyUrl"), true);
const shortRoute = readFileSync(path.join(root, "../app/r/[code]/route.ts"), "utf8");
const marketAnalysisRoute = readFileSync(path.join(root, "../app/market-analysis/[code]/route.ts"), "utf8");
const shortHandler = readFileSync(path.join(root, "./reportShortLinkHandler.ts"), "utf8");
assert.equal(shortRoute.includes('export const dynamic = "force-dynamic"'), true);
assert.equal(shortRoute.includes('export { GET, HEAD } from "@/lib/reportShortLinkHandler"'), true);
assert.equal(marketAnalysisRoute.includes('export const dynamic = "force-dynamic"'), true);
assert.equal(marketAnalysisRoute.includes('export { GET, HEAD } from "@/lib/reportShortLinkHandler"'), true);
assert.equal(shortHandler.includes("og:title"), true);
assert.equal(shortHandler.includes("insertReportView"), false);
assert.equal(shortHandler.includes("/api/reports/view"), false);
assert.equal(shortHandler.includes("status: 307"), true);
assert.equal(shortHandler.includes("reportPathWithQuery"), true);
assert.equal(shortHandler.includes("isLinkPreviewCrawler"), true);
const reportPage = readFileSync(path.join(root, "../app/report/[token]/page.tsx"), "utf8");
assert.equal(reportPage.includes("generateMetadata"), true);
assert.equal(/generateMetadata[\s\S]*insertReportView/.test(reportPage.split("export default")[0] || ""), false);

console.log("reportShortLink tests passed");
