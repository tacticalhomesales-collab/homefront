import { strict as assert } from "node:assert";
import { buildPartialAlertText, planPartialAlert } from "./partialLeadAlert";
import { isPartialManagedForm, isSecretPartialField, shouldCapturePartialPage } from "./partialFormCapture";
import { readFileSync } from "node:fs";
import type { PartialLeadRow } from "./partialLead";

const row: PartialLeadRow = {
	session_id: "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83",
	form_name: "buying",
	source: "partial",
	name: "Ada",
	phone: null,
	email: "ada@example.com",
	address: null,
	area: "Fallbrook",
	budget: null,
	notes: "Looking this spring",
	fields: {},
	page_path: "/buying",
	gclid: "abc",
	utm_source: "google",
	utm_medium: null,
	utm_campaign: null,
	utm_content: null,
	utm_term: "fallbrook real estate",
	sms_consent: false,
	submitted: false,
	lead_id: null,
	updated_at: "2026-12-22T18:40:00.000Z",
};

const first = planPartialAlert({ row, existing: null, hfTest: false, idleAlert: true });
assert.equal(first.send, true);
if (first.send) {
	assert.equal(first.update, false);
	assert.equal(first.title, "Unfinished form");
	assert.equal(first.text.startsWith("Form: buying"), true);
	assert.equal(first.text.includes("Unfinished form"), false);
	assert.equal(first.text.includes("Time: Dec 22, 10:40 AM PT"), true);
	assert.equal(first.text.includes("gclid: yes"), true);
	assert.equal(first.text.includes("utm_term: yes"), true);
	assert.equal(first.text.includes("not consent"), true);
}

assert.equal(planPartialAlert({ row, existing: { alert_count: 1, alert_fingerprint: "ne" }, hfTest: false, idleAlert: true }).send, false);
const withPhone = { ...row, phone: "4425550100" };
const update = planPartialAlert({ row: withPhone, existing: { alert_count: 1, alert_fingerprint: "ne" }, hfTest: false, idleAlert: true });
assert.equal(update.send, true);
if (update.send) assert.equal(update.update, true);
assert.equal(planPartialAlert({ row: withPhone, existing: { alert_count: 2, alert_fingerprint: "npe" }, hfTest: false, idleAlert: true }).send, false);
assert.equal(planPartialAlert({ row: { ...row, submitted: true }, existing: null, hfTest: false, idleAlert: true }).send, false);
assert.equal(planPartialAlert({ row, existing: null, hfTest: false, idleAlert: false }).send, false);

assert.equal(shouldCapturePartialPage("/buying"), true);
assert.equal(shouldCapturePartialPage("/admin"), false);
assert.equal(shouldCapturePartialPage("/partner/login"), false);
assert.equal(shouldCapturePartialPage("/chat"), false);
assert.equal(shouldCapturePartialPage("/report/abc"), false);
assert.equal(shouldCapturePartialPage("/r/fZUW4x_n"), false);
assert.equal(shouldCapturePartialPage("/market-analysis/W66RZMAS"), false);
assert.equal(shouldCapturePartialPage("/415-9th-street-td6uyhwl"), false);
assert.equal(isSecretPartialField({ type: "password", name: "password" }), true);
assert.equal(isSecretPartialField({ type: "text", name: "card_number", autocomplete: "cc-number" }), true);
assert.equal(isSecretPartialField({ type: "tel", name: "phone", autocomplete: "tel" }), false);
assert.equal(isPartialManagedForm({ hasAttribute: (name) => name === "data-partial-managed" }), true);
assert.equal(isPartialManagedForm({ hasAttribute: () => false }), false);

const buyerForm = readFileSync(new URL("../components/site/BuyerTextLanding.tsx", import.meta.url), "utf8");
const sellerForm = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
const tracker = readFileSync(new URL("../components/PartialSaveTracker.tsx", import.meta.url), "utf8");
const siteEvents = readFileSync(new URL("../components/SiteEventTracker.tsx", import.meta.url), "utf8");
assert.equal(buyerForm.includes('data-partial-managed="buyer"'), true);
assert.equal(sellerForm.includes('data-partial-managed="home_value"'), true);
assert.equal(sellerForm.includes('data-partial-managed="seller"'), true);
assert.equal(tracker.includes("isPartialManagedForm"), true);
assert.equal(tracker.includes("bindPartialPageExit"), true);
assert.equal(tracker.includes("flushIdle()"), true);
assert.equal(sellerForm.includes('schedulePartialLeadSave("seller"'), true);
assert.equal(sellerForm.includes("if (!email.trim() && !phone.trim() && !name.trim()) return;"), true);
assert.equal(sellerForm.includes("sellerPartialContact(email, phone, address, name)"), true);
assert.equal(sellerForm.includes("bindPartialPageExit"), true);
assert.equal(sellerForm.includes('data-partial-managed="seller"'), true);
assert.equal(buyerForm.includes("bindPartialPageExit"), true);
const client = readFileSync(new URL("./partialLeadClient.ts", import.meta.url), "utf8");
assert.equal(client.includes("visibilitychange"), true);
assert.equal(client.includes("keepalive: true"), true);
assert.equal(client.includes('"/api/partial-lead"'), true);
assert.equal(client.includes("sendBeacon"), true);
assert.equal(client.includes("flushPendingPartialLeads"), true);
assert.equal(siteEvents.includes("flushPendingPartialLeads()"), true);
assert.equal(siteEvents.indexOf("flushPendingPartialLeads()") < siteEvents.indexOf('logSiteEvent("page_exit"'), true);

const sample = buildPartialAlertText(row);
assert.equal(sample.startsWith("Form: buying"), true);
assert.equal(sample.includes("2026-12-22T18:40:00.000Z"), false);
console.log("partialLeadAlert tests passed");
console.log(sample);
