import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
	REPORT_ALERT_THROTTLE_MS,
	REPORT_PDF_MAX_BYTES,
	authorizeReportUpload,
	deviceFromUserAgent,
	isBotUserAgent,
	isCountedReportView,
	isPdfMagic,
	isPrivateReportPath,
	isReportToken,
	newReportToken,
	reportAlertSubject,
	reportKeyMatches,
	shouldSendReportAlert,
	splitReportAddress,
	validateReportPdf,
} from "./reportLinks";

const tokenA = newReportToken();
const tokenB = newReportToken();
assert.equal(tokenA.length >= 32, true);
assert.equal(tokenB.length >= 32, true);
assert.equal(tokenA === tokenB, false);
assert.equal(isReportToken(tokenA), true);
assert.equal(/^[A-Za-z0-9_-]+$/.test(tokenA), true);
assert.equal(tokenA.includes("Test"), false);
assert.equal(isReportToken("short"), false);
assert.equal(isReportToken("lead-name-123-test-st"), false);
assert.equal(isReportToken("abc+def/ghi=" + "x".repeat(32)), false);

assert.equal(authorizeReportUpload("secret-key", "secret-key"), true);
assert.equal(authorizeReportUpload("secret-key", "other-key"), false);
assert.equal(authorizeReportUpload(null, "secret-key"), false);
assert.equal(authorizeReportUpload("secret-key", ""), false);
assert.equal(authorizeReportUpload("secret-key", undefined), false);
assert.equal(reportKeyMatches("abc", "abc"), true);
assert.equal(reportKeyMatches("abc", "abd"), false);

const pdf = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
const notPdf = Uint8Array.from([0x89, 0x50, 0x4e, 0x47]);
assert.equal(isPdfMagic(pdf), true);
assert.equal(isPdfMagic(notPdf), false);
assert.equal(validateReportPdf({ bytes: pdf, size: pdf.length, filename: "cma.pdf", mimeType: "application/pdf" }).ok, true);
assert.equal(validateReportPdf({ bytes: notPdf, size: notPdf.length, filename: "cma.pdf", mimeType: "application/pdf" }).ok, false);
assert.equal(validateReportPdf({ bytes: pdf, size: REPORT_PDF_MAX_BYTES + 1, filename: "cma.pdf" }).ok, false);
assert.equal(validateReportPdf({ bytes: pdf, size: pdf.length, filename: "cma.exe" }).ok, false);
assert.equal(validateReportPdf({ bytes: pdf, size: 0, filename: "cma.pdf" }).ok, false);

assert.equal(isBotUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1)"), true);
assert.equal(isBotUserAgent("Mozilla/5.0 (compatible; bingbot/2.0)"), true);
assert.equal(isBotUserAgent("GoogleImageProxy"), true);
assert.equal(isBotUserAgent("Mozilla/5.0 Outlook Safe Links"), true);
assert.equal(isBotUserAgent("Mimecast Link Scanner"), true);
assert.equal(isBotUserAgent("Proofpoint URL Defense"), true);
assert.equal(isBotUserAgent("Mozilla/5.0 HeadlessChrome/120.0"), true);
assert.equal(isBotUserAgent("curl/8.5.0"), true);
assert.equal(isBotUserAgent(""), true);
assert.equal(isBotUserAgent(null), true);
assert.equal(
	isBotUserAgent(
		"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
	),
	false,
);
assert.equal(
	isBotUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"),
	false,
);

assert.equal(isCountedReportView({ source: "beacon", isBot: false, isTest: false }), true);
assert.equal(isCountedReportView({ source: "page_get", isBot: false, isTest: false }), false);
assert.equal(isCountedReportView({ source: "beacon", isBot: true, isTest: false }), false);
assert.equal(isCountedReportView({ source: "beacon", isBot: false, isTest: true }), false);

const now = Date.parse("2026-12-23T22:00:00.000Z");
assert.equal(shouldSendReportAlert({ counted: true, lastAlertedAt: null, nowMs: now }), true);
assert.equal(shouldSendReportAlert({ counted: false, lastAlertedAt: null, nowMs: now }), false);
assert.equal(
	shouldSendReportAlert({ counted: true, lastAlertedAt: "2026-12-23T21:40:00.000Z", nowMs: now }),
	false,
);
assert.equal(
	shouldSendReportAlert({
		counted: true,
		lastAlertedAt: new Date(now - REPORT_ALERT_THROTTLE_MS).toISOString(),
		nowMs: now,
	}),
	true,
);
assert.equal(
	shouldSendReportAlert({
		counted: true,
		lastAlertedAt: new Date(now - REPORT_ALERT_THROTTLE_MS + 1).toISOString(),
		nowMs: now,
	}),
	false,
);

assert.equal(reportAlertSubject("Test Lead", "123 Test St"), "Report opened: Test Lead – 123 Test St");
assert.equal(deviceFromUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), "iPhone");
assert.deepEqual(splitReportAddress("37548 Coffeeberry Ct, Murrieta, CA 92563"), {
	street: "37548 Coffeeberry Ct",
	locality: "Murrieta, CA 92563",
});
assert.deepEqual(splitReportAddress("1234 Sample Ridge Way, Fallbrook, CA (TEST)"), {
	street: "1234 Sample Ridge Way",
	locality: "Fallbrook, CA (TEST)",
});
assert.deepEqual(splitReportAddress("123 Test St"), { street: "123 Test St", locality: "" });
assert.equal(isPrivateReportPath("/report/abc"), true);
assert.equal(isPrivateReportPath("/report"), true);
assert.equal(isPrivateReportPath("/r/fZUW4x_n"), true);
assert.equal(isPrivateReportPath("/r"), true);
assert.equal(isPrivateReportPath("/market-analysis/W66RZMAS"), true);
assert.equal(isPrivateReportPath("/market-analysis"), true);
assert.equal(isPrivateReportPath("/market-analysis/"), true);
assert.equal(isPrivateReportPath("/market-report"), false);
assert.equal(isPrivateReportPath("/reviews"), false);
assert.equal(isPrivateReportPath("/sell"), false);
assert.equal(isPrivateReportPath("/415-9th-street-td6uyhwl"), true);
assert.equal(isPrivateReportPath("/416-9th-street-td6uyhwl"), true);

const robots = readFileSync(
	path.join(path.dirname(fileURLToPath(import.meta.url)), "../app/robots.ts"),
	"utf8",
);
assert.equal(robots.includes('"/r/"'), true);
assert.equal(robots.includes('"/market-analysis"'), true);
assert.equal(robots.includes('"/market-analysis/"'), true);

const sql = readFileSync(
	path.join(path.dirname(fileURLToPath(import.meta.url)), "../supabase/migrations/20261223230000_create_report_links.sql"),
	"utf8",
);
assert.equal(/alter table public\."Leads"/i.test(sql), false);
assert.equal(/force row level security/i.test(sql), true);
assert.equal(/cma-reports/.test(sql), true);
assert.equal(/public = false/.test(sql) || /false,\s*26214400/.test(sql), true);
assert.equal(/grant .* to anon/i.test(sql), false);

const reportPage = readFileSync(
	path.join(path.dirname(fileURLToPath(import.meta.url)), "../app/report/[token]/page.tsx"),
	"utf8",
);
assert.equal(reportPage.includes("<iframe"), false);
assert.equal(reportPage.includes("ReportPdfViewer"), true);
assert.equal(reportPage.includes("ReportEngagementTracker"), true);
assert.equal(reportPage.includes("Download PDF"), true);
assert.equal(reportPage.includes("/homefront-badge.png"), true);
assert.equal(reportPage.includes("REPORT_PREPARED_BY"), true);
assert.equal(reportPage.includes("generateMetadata"), true);
assert.equal(reportPage.includes("insertReportView"), true);
assert.equal(reportPage.includes("isOwnerReportViewer"), true);
assert.equal(reportPage.includes("reportPreviewMetadata"), true);
assert.equal(reportPage.includes("Your Market Analysis"), false);
assert.equal(reportPage.includes("<footer"), true);
assert.equal(reportPage.includes('href="/"'), true);
assert.equal(reportPage.includes("from \"next/link\""), false);
assert.equal(reportPage.includes("<a"), true);
assert.equal(reportPage.includes('aria-label="HomeFront homepage"'), true);
assert.equal(reportPage.includes("HomeFront.ai →"), false);
assert.equal(reportPage.includes("ReportFloatingHome"), true);
assert.equal(reportPage.includes("pr-28"), true);
assert.equal(reportPage.includes("min-w-0 flex-1"), true);
assert.equal(reportPage.includes("sticky top-"), false);
assert.equal(reportPage.includes("safe-area-inset-top"), true);
assert.equal(reportPage.includes("safe-area-inset-right"), true);
assert.equal((reportPage.match(/>\s*Home\s*</g) || []).length, 0);

const floatingHome = readFileSync(
	path.join(path.dirname(fileURLToPath(import.meta.url)), "../components/report/ReportFloatingHome.tsx"),
	"utf8",
);
assert.equal(floatingHome.includes('href="/"'), true);
assert.equal(floatingHome.includes("pointer-events-none"), true);
assert.equal(floatingHome.includes("pointer-events-auto"), true);
assert.equal(floatingHome.includes("fixed inset-x-0 top-0 z-30"), true);
assert.equal(floatingHome.includes("max-w-3xl"), true);
assert.equal(floatingHome.includes("safe-area-inset-top"), true);
assert.equal(floatingHome.includes("safe-area-inset-right"), true);
assert.equal(floatingHome.includes("bg-[#0284c7]"), true);
assert.equal(floatingHome.includes('fill="currentColor"'), true);
assert.equal(floatingHome.includes("ml-auto"), true);
assert.equal(/>\s*Home\s*</.test(floatingHome), true);
assert.equal(reportPage.includes("Text us"), true);
assert.equal(reportPage.includes("REPORT_PHONE_SMS"), true);
assert.equal(reportPage.includes("REPORT_PHONE_TEL"), true);
assert.equal(reportPage.includes("fixed inset-x-0 bottom-0 z-30"), true);
assert.equal(reportPage.includes("pb-24"), true);
assert.equal(reportPage.includes("Questions? Call or text"), false);
assert.equal(reportPage.includes("REPORT_PHONE_DISPLAY"), false);
assert.equal((reportPage.match(/>\s*Call\s*</g) || []).length, 1);
assert.equal((reportPage.match(/>\s*Text\s*</g) || []).length, 0);
assert.equal(reportPage.includes("ReportViewBeacon"), true);
assert.equal(reportPage.includes("GetTheAppBar"), false);
assert.equal(reportPage.includes("metaPixel"), false);

const viewer = readFileSync(
	path.join(path.dirname(fileURLToPath(import.meta.url)), "../components/report/ReportPdfViewer.tsx"),
	"utf8",
);
assert.equal(viewer.includes("/pdfjs/pdf.worker.min.mjs"), true);
assert.equal(viewer.includes("canvas.dataset.page"), true);
assert.equal(viewer.includes("cdn"), false);
assert.equal(/https?:\/\//.test(viewer), false);
assert.equal(viewer.includes("ResizeObserver"), true);
assert.equal(viewer.includes("|| 320"), false);
assert.equal(viewer.includes("loadingTask"), true);
assert.equal(viewer.includes("task?.destroy"), true);
assert.equal(viewer.includes("pdf?.destroy"), false);
assert.equal(viewer.includes("pdf.destroy"), false);

console.log("reportLinks tests passed");
