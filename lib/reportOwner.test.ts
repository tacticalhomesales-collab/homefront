import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isCountedReportView } from "./reportLinks";
import {
	REPORT_OWNER_COOKIE,
	REPORT_OWNER_OPTOUT_MESSAGE,
	authorizeReportOwnerOptOut,
	cookieHasOwnerOptOut,
	ipIsReportOwner,
	isOwnerReportViewer,
	parseReportOwnerIps,
	reportOwnerCookieHeader,
	reportOwnerOptOutHtml,
} from "./reportOwner";
import { GET } from "../app/api/report-owner-optout/route";

assert.equal(cookieHasOwnerOptOut("hf_owner=1"), true);
assert.equal(cookieHasOwnerOptOut("a=b; hf_owner=1; c=d"), true);
assert.equal(cookieHasOwnerOptOut("hf_owner=0"), false);
assert.equal(cookieHasOwnerOptOut("hf_test=1"), false);
assert.equal(cookieHasOwnerOptOut(null), false);

assert.deepEqual(parseReportOwnerIps(" 203.0.113.10, 198.51.100.2 "), ["203.0.113.10", "198.51.100.2"]);
assert.deepEqual(parseReportOwnerIps(""), []);
assert.equal(ipIsReportOwner("203.0.113.10", ["203.0.113.10"]), true);
assert.equal(ipIsReportOwner("::ffff:203.0.113.10", ["203.0.113.10"]), true);
assert.equal(ipIsReportOwner("198.51.100.2", ["203.0.113.10"]), false);
assert.equal(ipIsReportOwner(null, ["203.0.113.10"]), false);

assert.equal(isOwnerReportViewer({ cookieHeader: "hf_owner=1", ip: "198.51.100.9", ownerIps: "203.0.113.10" }), true);
assert.equal(isOwnerReportViewer({ cookieHeader: null, ip: "203.0.113.10", ownerIps: "203.0.113.10" }), true);
assert.equal(isOwnerReportViewer({ cookieHeader: null, ip: "198.51.100.9", ownerIps: "203.0.113.10" }), false);

assert.equal(authorizeReportOwnerOptOut("secret-key", { REPORT_UPLOAD_KEY: "secret-key" }), true);
assert.equal(authorizeReportOwnerOptOut("secret-key", { REPORT_OWNER_OPTOUT_KEY: "opt-out", REPORT_UPLOAD_KEY: "secret-key" }), false);
assert.equal(authorizeReportOwnerOptOut("opt-out", { REPORT_OWNER_OPTOUT_KEY: "opt-out", REPORT_UPLOAD_KEY: "secret-key" }), true);
assert.equal(authorizeReportOwnerOptOut("wrong", { REPORT_UPLOAD_KEY: "secret-key" }), false);
assert.equal(authorizeReportOwnerOptOut("secret-key", {}), false);

const cookie = reportOwnerCookieHeader();
assert.equal(cookie.includes(`${REPORT_OWNER_COOKIE}=1`), true);
assert.equal(cookie.includes("Max-Age=31536000"), true);
assert.equal(cookie.includes("HttpOnly"), true);
assert.equal(cookie.includes("Secure"), true);
assert.equal(cookie.includes("SameSite=Lax"), true);
assert.equal(reportOwnerOptOutHtml().includes(REPORT_OWNER_OPTOUT_MESSAGE), true);

assert.equal(isCountedReportView({ source: "beacon", isBot: false, isTest: true }), false);

async function runRouteTests() {
	const previousUpload = process.env.REPORT_UPLOAD_KEY;
	const previousOptOut = process.env.REPORT_OWNER_OPTOUT_KEY;
	process.env.REPORT_UPLOAD_KEY = "upload-secret";
	delete process.env.REPORT_OWNER_OPTOUT_KEY;
	try {
		const denied = await GET(new Request("https://www.thehomefront.ai/api/report-owner-optout?key=wrong"));
		assert.equal(denied.status, 404);
		assert.equal(denied.headers.get("Set-Cookie"), null);

		const missing = await GET(new Request("https://www.thehomefront.ai/api/report-owner-optout"));
		assert.equal(missing.status, 404);

		const allowed = await GET(new Request("https://www.thehomefront.ai/api/report-owner-optout?key=upload-secret"));
		assert.equal(allowed.status, 200);
		assert.equal((await allowed.text()).includes(REPORT_OWNER_OPTOUT_MESSAGE), true);
		const setCookie = allowed.headers.get("Set-Cookie") || "";
		assert.equal(setCookie.includes("hf_owner=1"), true);
		assert.equal(setCookie.includes("HttpOnly"), true);
		assert.equal(setCookie.includes("Secure"), true);
		assert.equal(setCookie.includes("SameSite=Lax"), true);
		assert.equal(allowed.headers.get("X-Robots-Tag"), "noindex, nofollow, noarchive");
	} finally {
		if (previousUpload === undefined) delete process.env.REPORT_UPLOAD_KEY;
		else process.env.REPORT_UPLOAD_KEY = previousUpload;
		if (previousOptOut === undefined) delete process.env.REPORT_OWNER_OPTOUT_KEY;
		else process.env.REPORT_OWNER_OPTOUT_KEY = previousOptOut;
	}
}

const root = path.dirname(fileURLToPath(import.meta.url));
const reportPage = readFileSync(path.join(root, "../app/report/[token]/page.tsx"), "utf8");
const viewRoute = readFileSync(path.join(root, "../app/api/reports/view/route.ts"), "utf8");
assert.equal(reportPage.includes("isOwnerReportViewer"), true);
assert.equal(reportPage.includes("is_test: isTest"), true);
assert.equal(viewRoute.includes("isOwnerReportViewer"), true);
assert.equal(viewRoute.includes("is_test: isTest"), true);
assert.equal(viewRoute.includes("recordCountedView"), true);

runRouteTests()
	.then(() => {
		console.log("reportOwner tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
