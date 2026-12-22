import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { PARTIAL_SAVE_DEBOUNCE_MS, missingPartialLeadsTable, parsePartialLead } from "./partialLead";
import { partialFieldsSignature, partialSaveUnchanged } from "./partialLeadClient";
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
assert.equal(PARTIAL_SAVE_DEBOUNCE_MS, 300);
assert.equal(partialFieldsSignature("buyer", { name: "Ada" }), partialFieldsSignature("buyer", { name: "Ada" }));
assert.equal(partialSaveUnchanged("buyer", { name: "Ada" }), false);
assert.equal(parsePartialLead({ session_id: session, form_name: "buying", name: "Ada", notes: "Fallbrook" }).ok, true);
assert.equal(parsePartialLead({ session_id: session, form_name: "BAD NAME", name: "Ada" }).ok, false);
assert.equal(shouldWritePartialLead({ vercelEnv: "preview" }), false);
assert.equal(shouldWritePartialLead({ vercelEnv: "production" }), true);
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

	const beacon = await handlePartialLeadRequest(
		new Request("https://preview.example/api/partial-lead", {
			method: "POST",
			headers: { "Content-Type": "text/plain" },
			body: JSON.stringify({ session_id: session, form_name: "buyer", name: "Ada", hf_test: "1" }),
		}),
		{ vercelEnv: "preview" },
	);
	assert.equal(beacon.status, 200);
	assert.equal(((await beacon.json()) as { ok?: boolean }).ok, true);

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
}

runApiTests()
	.then(() => {
		console.log("partialLead tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
