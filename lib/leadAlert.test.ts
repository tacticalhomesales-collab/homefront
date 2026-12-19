import { strict as assert } from "node:assert";
import { LEAD_ALERT_TO, buildLeadAlertMessage, leadAlertSendBody, planLeadAlert, scheduleLeadAlert } from "./leadAlert";

const gclid = "GCLID-SECRET-99";
const showing = {
	lead_name: "Jordan Blake",
	lead_phone: "5550100199",
	journey: {
		lead_type: "showing request",
		offer: "showing request",
		area: "Citro Fallbrook",
		neighborhood: "Citro Fallbrook",
		timing: "This week",
		page_path: "/real-estate/fallbrook",
		utm_source: "google",
		utm_medium: "cpc",
		utm_campaign: "fallbrook",
		utm_content: "ad",
		utm_term: "citro fallbrook homes for sale",
		gclid,
		budget: "",
	},
};

const message = buildLeadAlertMessage(showing);
assert.equal(message.to, LEAD_ALERT_TO);
assert.equal(message.subject, "New showing request: Jordan Blake, Citro Fallbrook");
assert.equal(message.text.startsWith("Goal: text back within 5 minutes."), true);
assert.equal(message.text.includes("sms:+15550100199"), true);
assert.equal(message.text.includes("tel:+15550100199"), true);
assert.equal(message.html.includes('href="sms:+15550100199"'), true);
assert.equal(message.html.includes('href="tel:+15550100199"'), true);
assert.equal(message.html.includes(">Text</a>"), true);
assert.equal(message.html.includes(">Call</a>"), true);
assert.equal(message.text.includes("Text consent: no"), true);
assert.deepEqual(leadAlertSendBody(message).to, [LEAD_ALERT_TO]);
assert.equal(message.text.includes("Lead type: Showing request"), true);
assert.equal(message.text.includes("Name: Jordan Blake"), true);
assert.equal(message.text.includes("Phone: 5550100199"), true);
assert.equal(message.text.includes("Area: Citro Fallbrook"), true);
assert.equal(message.text.includes("Budget:"), true);
assert.equal(message.text.includes("Page: /real-estate/fallbrook"), true);
assert.equal(message.text.includes("Offer: Showing request"), true);
assert.equal(message.text.includes("UTM source: google"), true);
assert.equal(message.text.includes("UTM medium: cpc"), true);
assert.equal(message.text.includes("UTM campaign: fallbrook"), true);
assert.equal(message.text.includes("UTM content: ad"), true);
assert.equal(message.text.includes("UTM term: citro fallbrook homes for sale"), true);
assert.equal(message.text.includes("gclid: yes"), true);
assert.equal(message.text.includes(gclid), false);
assert.equal(message.html.includes(gclid), false);
assert.equal(message.text.includes("Timing: This week"), true);

const skipped = planLeadAlert(showing, {});
assert.equal(skipped.status, "skipped");
assert.equal(skipped.message?.subject, "New showing request: Jordan Blake, Citro Fallbrook");

const queued = planLeadAlert(showing, { RESEND_API_KEY: "re_example" });
assert.equal(queued.status, "queued");

for (const name of ["TEST", "test", "  Test  "]) {
	assert.equal(planLeadAlert({ ...showing, lead_name: name }, { RESEND_API_KEY: "re_example" }).status, "suppressed", name);
}
for (const name of ["Test Lead (Admin)", "contest entry", "Celeste Testa", "Atesta"]) {
	assert.equal(planLeadAlert({ ...showing, lead_name: name }, { RESEND_API_KEY: "re_example" }).status, "queued", name);
}

async function assertScheduleWaits() {
	let queuedLogged = false;
	let scheduled: (() => Promise<void>) | undefined;
	let delivered = false;
	let release: () => void = () => {};
	const delivery = new Promise<void>((resolve) => {
		release = () => {
			delivered = true;
			resolve();
		};
	});
	const originalLog = console.log;
	console.log = (...args: unknown[]) => {
		if (args[0] === "[lead-alert] queued") queuedLogged = true;
	};
	try {
		scheduleLeadAlert(message, (task) => {
			assert.equal(queuedLogged, true);
			scheduled = task;
		}, () => delivery);
	} finally {
		console.log = originalLog;
	}
	assert.equal(queuedLogged, true);
	assert.equal(typeof scheduled, "function");
	const pending = scheduled!();
	assert.ok(pending instanceof Promise);
	assert.equal(delivered, false);
	let settled = false;
	void pending.then(() => {
		settled = true;
	});
	await Promise.resolve();
	assert.equal(settled, false);
	release();
	await pending;
	assert.equal(delivered, true);
	assert.equal(settled, true);
}

assert.equal(
	planLeadAlert({ ...showing, journey: { ...showing.journey, hf_test: "1" } }, { RESEND_API_KEY: "re_example" }).status,
	"suppressed",
);
assert.equal(
	planLeadAlert(
		{ lead_name: "Ada", lead_phone: "5550100100", requestUrl: "https://preview.example/api/lead?hf_test=1" },
		{ RESEND_API_KEY: "re_example" },
	).status,
	"suppressed",
);
assert.equal(
	planLeadAlert(
		{ lead_name: "Ada", lead_phone: "5550100100", page_url: "https://www.thehomefront.ai/consultation?hf_test=1" },
		{ RESEND_API_KEY: "re_example" },
	).status,
	"suppressed",
);

const buyer = buildLeadAlertMessage({
	lead_name: "Ada",
	lead_phone: "4425550100",
	journey: {
		source: "consultation",
		offer: "home_shortlist",
		page_path: "/consultation",
		notes: "Preferred area: Fallbrook; budget: $650,000–$750,000",
		utm_source: "google",
	},
});
assert.equal(buyer.subject, "New website lead: Ada");
assert.equal(buyer.text.includes("Text consent: no"), true);

const consented = buildLeadAlertMessage({
	...showing,
	journey: { ...showing.journey, sms_consent: true },
});
assert.equal(consented.text.includes("Text consent: yes"), true);
assert.equal(consented.subject, "New showing request: Jordan Blake, Citro Fallbrook");
assert.equal(buyer.text.includes("Area: Fallbrook"), true);
assert.equal(buyer.text.includes("Budget: $650,000–$750,000"), true);
assert.equal(buyer.text.includes("gclid: no"), true);
assert.equal(buyer.text.includes("Offer: home_shortlist"), true);
assert.equal(buyer.text.includes("Email:"), true);
assert.equal(buyer.text.includes("Send by:"), false);
assert.equal(buyer.text.includes("Notes: Preferred area: Fallbrook; budget: $650,000–$750,000"), true);

const pcs = buildLeadAlertMessage({
	lead_name: "Riley",
	lead_phone: "4425550199",
	journey: {
		source: "pcs_move_form",
		offer: "pcs",
		area: "Camp Pendleton",
		timing: "June 2027",
		intent: "buy",
		notes: "PCS move; arrival: June 2027; location: Camp Pendleton; looking to: buy",
		page_path: "/consultation",
	},
});
assert.equal(pcs.text.includes("Area: Camp Pendleton"), true);
assert.equal(pcs.text.includes("Arrival: June 2027"), true);
assert.equal(pcs.text.includes("Looking to: buy"), true);
assert.equal(pcs.text.includes("Notes: PCS move; arrival: June 2027; location: Camp Pendleton; looking to: buy"), true);
assert.equal(pcs.text.includes("Offer: pcs"), true);

const called = buildLeadAlertMessage({
	lead_name: "Ada",
	lead_phone: "4425550100",
	lead_email: "ada@example.com",
	journey: { offer: "buyer", page_path: "/", contact_preference: "call", area: "Fallbrook" },
});
assert.equal(called.text.includes("Phone: 4425550100"), true);
assert.equal(called.text.includes("Email: ada@example.com"), true);
assert.equal(called.text.includes("Send by: call"), true);
assert.equal(called.text.includes("Text consent: no"), true);

assertScheduleWaits()
	.then(() => {
		console.log("leadAlert tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
