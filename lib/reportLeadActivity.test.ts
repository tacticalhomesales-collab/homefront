import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { reportAlertBody } from "./reportLinks";
import {
	appendActivityToJourney,
	buildReportActivityEvent,
	formatOpenedHistory,
	keepExistingActivity,
	mergeMissingActivity,
	pickLeadForReport,
	shortDeviceFromUserAgent,
} from "./reportLeadActivity";

const silentKnoll = {
	id: "bd04c3f7-977a-413d-8753-ff15ce39d251",
	created_at: "2026-12-24T00:21:40.486Z",
	lead_email: null,
	journey: {
		property_address: "4657 Silent Knoll Dr, Fallbrook, CA 92028",
		normalized_address: "4657 silent knoll dr fallbrook ca 92028",
		source: "home_value",
	},
};

const olderSameAddress = {
	id: "11111111-1111-4111-8111-111111111111",
	created_at: "2026-12-20T00:00:00.000Z",
	lead_email: null,
	journey: { normalized_address: "4657 silent knoll dr fallbrook ca 92028" },
};

const emailLead = {
	id: "22222222-2222-4222-8222-222222222222",
	created_at: "2026-12-22T00:00:00.000Z",
	lead_email: "Seller@Example.com",
	journey: { normalized_address: "1 other st" },
};

assert.equal(
	pickLeadForReport([olderSameAddress, silentKnoll], {
		leadEmail: "kienan@thehomefront.ai",
		propertyAddress: "4657 Silent Knoll Dr, Fallbrook, CA 92028",
	})?.id,
	silentKnoll.id,
);
assert.equal(
	pickLeadForReport([emailLead, silentKnoll], {
		leadEmail: "seller@example.com",
		propertyAddress: "4657 Silent Knoll Dr, Fallbrook, CA 92028",
	})?.id,
	emailLead.id,
);
assert.equal(
	pickLeadForReport([silentKnoll], {
		leadEmail: null,
		propertyAddress: "123 Test St",
	}),
	null,
);

assert.equal(
	shortDeviceFromUserAgent(
		"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
	),
	"Android Chrome",
);
assert.equal(
	shortDeviceFromUserAgent(
		"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
	),
	"iPhone Safari",
);

const created = buildReportActivityEvent({
	type: "report_created",
	at: "2026-12-24T00:23:53.362Z",
	reportLinkId: "0bada648-0df9-49c6-bd36-3569d96ac6d4",
	propertyAddress: "4657 Silent Knoll Dr, Fallbrook, CA 92028",
	device: "Upload",
	source: "upload",
});
const opened = buildReportActivityEvent({
	type: "report_opened",
	at: "2026-12-24T00:24:59.136Z",
	reportLinkId: "0bada648-0df9-49c6-bd36-3569d96ac6d4",
	propertyAddress: "4657 Silent Knoll Dr, Fallbrook, CA 92028",
	userAgent:
		"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
	source: "beacon",
});

const priorJourney = {
	notes: "Property for market analysis: 4657 Silent Knoll Dr, Fallbrook, CA 92028",
	offer: "seller",
	source: "home_value",
	normalized_address: "4657 silent knoll dr fallbrook ca 92028",
};
const withCreated = appendActivityToJourney(priorJourney, created);
assert.equal(withCreated.notes, priorJourney.notes);
assert.equal(withCreated.source, "home_value");
assert.equal(Array.isArray(withCreated.activity), true);
assert.equal((withCreated.activity as unknown[]).length, 1);
const withOpened = appendActivityToJourney(withCreated, opened);
assert.equal((withOpened.activity as unknown[]).length, 2);
assert.equal(withOpened.normalized_address, priorJourney.normalized_address);

const kept = keepExistingActivity(withOpened, { source: "seller_consultation", offer: "seller" });
assert.equal(Array.isArray(kept?.activity), true);
assert.equal((kept?.activity as unknown[]).length, 2);
assert.equal(kept?.source, "seller_consultation");

const merged = mergeMissingActivity(withCreated, [created, opened]);
assert.equal(merged.added.length, 1);
assert.equal((merged.journey.activity as unknown[]).length, 2);

assert.equal(
	formatOpenedHistory(3, "2026-12-24T00:24:59.000Z", "2026-12-24T00:36:04.000Z"),
	"Opened 3 times · first Dec 23 4:24 PM PT · latest Dec 23 4:36 PM PT",
);
assert.equal(
	formatOpenedHistory(1, "2026-12-24T00:40:00.000Z"),
	"Opened 1 time · first Dec 23 4:40 PM PT · latest Dec 23 4:40 PM PT",
);

const alert = reportAlertBody({
	leadName: "Kienan & Morgan Wubs",
	propertyAddress: "4657 Silent Knoll Dr, Fallbrook, CA 92028",
	leadEmail: "kienan@thehomefront.ai",
	viewedAt: new Date("2026-12-24T00:36:04.000Z"),
	viewNumber: 3,
	userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/120.0.0.0 Mobile Safari/537.36",
	firstViewedAt: "2026-12-24T00:24:59.000Z",
	matchedLead: {
		id: silentKnoll.id,
		name: "Home value request",
		phone: "",
		email: null,
	},
});
assert.equal(alert.includes("Opened 3 times · first Dec 23 4:24 PM PT · latest Dec 23 4:36 PM PT"), true);
assert.equal(alert.includes("View number:"), false);
assert.equal(alert.includes("Lead name:"), false);
assert.equal(alert.includes("Home value request"), false);
assert.equal(alert.includes("(none)"), false);
assert.equal(alert.includes("Lead email:"), false);
assert.equal(alert.includes("Phone:"), false);
assert.equal(alert.includes("Email: kienan@thehomefront.ai"), true);
assert.equal(alert.split("\n").length, 5);

const alertWithLeadContact = reportAlertBody({
	leadName: "Steven & Wendy Proffitt",
	propertyAddress: "37548 Coffeeberry Ct, Murrieta, CA 92563",
	leadEmail: "steveproffitt70@gmail.com",
	viewedAt: new Date("2026-12-24T00:36:04.000Z"),
	viewNumber: 1,
	userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
	firstViewedAt: "2026-12-24T00:36:04.000Z",
	matchedLead: {
		id: "9815219e-2ea6-42b5-92c8-45d9d0f5a297",
		name: "Steven Proffitt",
		phone: "7605550100",
		email: "steven@example.com",
	},
});
assert.equal(alertWithLeadContact.includes("Phone: 7605550100"), true);
assert.equal(alertWithLeadContact.includes("Email: steven@example.com"), true);
assert.equal(alertWithLeadContact.includes("steveproffitt70@gmail.com"), false);

const root = path.dirname(fileURLToPath(import.meta.url));
const downloadRoute = readFileSync(path.join(root, "../app/api/reports/download/route.ts"), "utf8");
assert.equal(downloadRoute.includes("report_pdf_downloaded"), true);
assert.equal(downloadRoute.includes("isTest"), true);
const downloadButton = readFileSync(path.join(root, "../components/report/ReportDownloadButton.tsx"), "utf8");
assert.equal(downloadButton.includes("/api/reports/download"), true);
assert.equal(downloadButton.includes("hf_test"), true);
const viewRoute = readFileSync(path.join(root, "../app/api/reports/view/route.ts"), "utf8");
assert.equal(viewRoute.includes("report_opened"), true);
assert.equal(viewRoute.includes("logReportActivity"), true);
const uploadRoute = readFileSync(path.join(root, "../app/api/reports/route.ts"), "utf8");
assert.equal(uploadRoute.includes("resolveReportLeadId"), true);
assert.equal(uploadRoute.includes("report_created"), true);
const backfill = readFileSync(path.join(root, "../scripts/backfill-report-lead-activity.ts"), "utf8");
assert.equal(backfill.includes("--write"), true);
assert.equal(backfill.includes("dry-run"), true);
assert.equal(/alter table/i.test(backfill), false);

console.log("reportLeadActivity tests passed");
