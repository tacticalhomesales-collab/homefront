import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { PARTIAL_SAVE_DEBOUNCE_MS, PARTIAL_SWEEP_IDLE_MS, PARTIAL_SWEEP_MAX_AGE_MS, missingPartialLeadsTable, parsePartialLead } from "./partialLead";
import { handlePartialLeadRequest, shouldWritePartialLead } from "./partialLeadApi";

const session = "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83";

const parsed = parsePartialLead({
	session_id: session,
	form_name: "buyer",
	name: "Ada",
	phone: "4425550100",
	page_path: "/consultation",
	gclid: "abc",
	utm_term: "fallbrook real estate",
	sms_consent: true,
});
assert.equal(parsed.ok && !parsed.skipped && parsed.row.source, "partial");
assert.equal(parsed.ok && !parsed.skipped && parsed.row.sms_consent, false);
assert.equal(parsed.ok && !parsed.skipped && parsed.row.utm_term, "fallbrook real estate");

const empty = parsePartialLead({ session_id: session, form_name: "buyer" });
assert.equal(empty.ok && empty.skipped, true);

const testSkip = parsePartialLead({
	session_id: session,
	form_name: "seller",
	address: "123 Main Street, Fallbrook, CA",
	hf_test: "1",
});
assert.equal(testSkip.ok && testSkip.skipped, true);

assert.equal(parsePartialLead({ session_id: "no", form_name: "buyer", name: "Ada" }).ok, false);
assert.equal(parsePartialLead({ session_id: session, form_name: "buying", name: "Ada", notes: "Fallbrook" }).ok, true);
assert.equal(parsePartialLead({ session_id: session, form_name: "BAD NAME", name: "Ada" }).ok, false);
assert.equal(PARTIAL_SAVE_DEBOUNCE_MS, 750);
assert.equal(PARTIAL_SWEEP_IDLE_MS, 30_000);
assert.equal(PARTIAL_SWEEP_MAX_AGE_MS, 24 * 60 * 60 * 1000);
assert.equal(shouldWritePartialLead({ vercelEnv: "preview" }), false);
assert.equal(shouldWritePartialLead({ vercelEnv: "preview", hfTest: true }), true);
assert.equal(shouldWritePartialLead({ vercelEnv: "production" }), true);
assert.equal(shouldWritePartialLead({ vercelEnv: "production", hfTest: true }), true);
assert.equal(missingPartialLeadsTable({ code: "42P01", message: "relation partial_leads does not exist" }), true);

const sql = readFileSync(new URL("../supabase/migrations/20261222180100_create_partial_leads.sql", import.meta.url), "utf8");
assert.match(sql, /create table public\.partial_leads/);
assert.match(sql, /alerted_at/);
assert.match(sql, /alert_count/);
assert.match(sql, /notes text/);
assert.match(sql, /char_length\(form_name\) between 1 and 80/);
assert.equal(sql.includes("form_name in ('buyer', 'seller', 'home_value')"), false);
assert.match(sql, /enable row level security/i);
assert.match(sql, /force row level security/i);
assert.equal(sql.includes("create policy"), false);
assert.equal(/grant select on table public\.partial_leads to anon/i.test(sql), false);
assert.equal(/alter table public\."Leads"/i.test(sql), false);

const eventsSql = readFileSync(new URL("../supabase/migrations/20261222180000_site_events_one_tap_partial.sql", import.meta.url), "utf8");
assert.match(eventsSql, /one_tap_shown/);
assert.match(eventsSql, /address_captured/);
assert.match(eventsSql, /partial_saved/);
assert.equal(/alter table public\."Leads"/i.test(eventsSql), false);

async function runApiTests() {
	const missing = await handlePartialLeadRequest(
		new Request("https://preview.example/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ session_id: session, form_name: "buyer", name: "Ada" }),
		}),
		{
			vercelEnv: "production",
			upsert: async () => ({ ok: false, missingTable: true, error: "42P01" }),
		},
	);
	assert.equal(missing.status, 200);
	assert.equal(((await missing.json()) as { ok?: boolean; stored?: boolean }).ok, true);

	const alerts: string[] = [];
	let sessionAlert: { submitted: boolean; alert_count: number; alert_fingerprint: string | null } | null = null;
	const idleBody = (formName: string, phone?: string) =>
		new Request("https://www.thehomefront.ai/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				session_id: session,
				form_name: formName,
				name: "Ada",
				phone: phone || null,
				idle_alert: true,
			}),
		});
	const alertDeps = {
		vercelEnv: "production",
		findExisting: async () => null,
		findSessionAlert: async () => sessionAlert,
		upsert: async () => ({ ok: true as const, created: false, stored: true }),
		notify: async (_text: string, title: string) => {
			alerts.push(title);
		},
		markAlerted: async (_session: string, _form: string, fingerprint: string, alertCount: number) => {
			sessionAlert = { submitted: false, alert_count: alertCount, alert_fingerprint: fingerprint };
		},
	};
	assert.equal((await handlePartialLeadRequest(idleBody("buyer"), alertDeps)).status, 200);
	assert.equal((await handlePartialLeadRequest(idleBody("consultation"), alertDeps)).status, 200);
	assert.deepEqual(alerts, ["Unfinished form"]);
	assert.equal((await handlePartialLeadRequest(idleBody("seller", "4425550100"), alertDeps)).status, 200);
	assert.deepEqual(alerts, ["Unfinished form", "Unfinished form update"]);

	const preview = await handlePartialLeadRequest(
		new Request("https://preview.example/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ session_id: session, form_name: "home_value", address: "123 Main" }),
		}),
		{ vercelEnv: "preview" },
	);
	assert.equal(preview.status, 200);
	assert.equal(((await preview.json()) as { stored?: boolean }).stored, false);

	const beacon = await handlePartialLeadRequest(
		new Request("https://www.thehomefront.ai/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "text/plain;charset=UTF-8" },
			body: JSON.stringify({
				session_id: session,
				form_name: "seller",
				email: "test.visitor@example.com",
				address: "100 Test Street, Fallbrook, CA",
				idle_alert: true,
				hf_test: "1",
				page_url: "https://preview.example/consultation?offer=seller&hf_test=1",
			}),
		}),
		{ vercelEnv: "preview" },
	);
	assert.equal(beacon.status, 200);
	assert.equal(((await beacon.json()) as { skipped?: boolean }).skipped, true);

	let beaconStored: { email?: string | null; phone?: string | null } | null = null;
	const beaconSave = await handlePartialLeadRequest(
		new Request("https://www.thehomefront.ai/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "text/plain;charset=UTF-8" },
			body: JSON.stringify({
				session_id: session,
				form_name: "seller",
				email: "leave.behind@example.com",
				phone: "4425550199",
				address: "100 Test Street, Fallbrook, CA",
			}),
		}),
		{
			vercelEnv: "production",
			upsert: async (row) => {
				beaconStored = { email: row.email, phone: row.phone };
				return { ok: true as const, created: true, stored: true };
			},
		},
	);
	assert.equal(beaconSave.status, 200);
	assert.equal(((await beaconSave.json()) as { stored?: boolean }).stored, true);
	assert.equal(beaconStored?.email, "leave.behind@example.com");
	assert.equal(beaconStored?.phone, "4425550199");

	const blobJsonSave = await handlePartialLeadRequest(
		new Request("https://www.thehomefront.ai/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: new Blob(
				[
					JSON.stringify({
						session_id: session,
						form_name: "buyer",
						email: "buyer.leave@example.com",
					}),
				],
				{ type: "application/json" },
			),
		}),
		{
			vercelEnv: "production",
			upsert: async (row) => {
				beaconStored = { email: row.email, phone: row.phone };
				return { ok: true as const, created: true, stored: true };
			},
		},
	);
	assert.equal(blobJsonSave.status, 200);
	assert.equal(beaconStored?.email, "buyer.leave@example.com");

	let previewStored = 0;
	const previewTest = await handlePartialLeadRequest(
		new Request("https://preview.example/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				session_id: session,
				form_name: "home_value",
				address: "100 Test Preview Ave, Fallbrook, CA",
				hf_test: "1",
			}),
		}),
		{
			vercelEnv: "preview",
			upsert: async () => {
				previewStored += 1;
				return { ok: true as const, created: true, stored: true };
			},
		},
	);
	assert.equal(previewStored, 1);
	assert.equal(((await previewTest.json()) as { stored?: boolean }).stored, true);
}

runApiTests()
	.then(() => {
		console.log("partialLead tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
