import { strict as assert } from "node:assert";
import {
	LEAD_ALERT_TO,
	buildLeadAlertMessage,
	buildLeadAlertSmsText,
	deliverLeadAlertSms,
	leadAlertSendBody,
	parseLeadAlertSmsRecipients,
	planLeadAlert,
	scheduleLeadAlert,
} from "./leadAlert";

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

const smsLead = {
	lead_name: "Jane Doe",
	lead_phone: "7605551234",
	journey: { area: "Fallbrook", budget: "$500K-$700K" },
};
const smsBody = "New lead: Jane Doe 760-555-1234. Fallbrook, $500K-$700K. Text back in 5 min.";

assert.equal(buildLeadAlertSmsText(smsLead), smsBody);
assert.equal(buildLeadAlertSmsText({ ...smsLead, lead_phone: "17605551234" }), smsBody);
assert.equal(
	buildLeadAlertSmsText({
		...smsLead,
		journey: { lead_type: "showing request", area: "Fallbrook", budget: "$500K-$700K" },
	}),
	"New showing request: Jane Doe 760-555-1234. Fallbrook, $500K-$700K. Text back in 5 min.",
);
assert.equal(
	buildLeadAlertSmsText({
		lead_name: "Jane Doe",
		lead_phone: "7605551234",
		journey: { notes: "Preferred area: Fallbrook; budget: $500K\u2013$700K" },
	}),
	smsBody,
);
assert.equal(buildLeadAlertSmsText(smsLead).length <= 160, true);

const clipped = buildLeadAlertSmsText({
	lead_name: "Jane Doe",
	lead_phone: "7605551234",
	journey: { area: "B".repeat(200), budget: "$500K-$700K" },
});
assert.equal(clipped.length <= 160, true);
assert.equal(clipped.startsWith("New lead: Jane Doe 760-555-1234."), true);
assert.equal(clipped.endsWith("Text back in 5 min."), true);
assert.equal(clipped.includes("$500K-$700K"), true);
assert.equal(clipped.includes("B".repeat(200)), false);
assert.equal(clipped.includes("B"), true);

const clippedName = buildLeadAlertSmsText({
	lead_name: "A".repeat(200),
	lead_phone: "7605551234",
	journey: { area: "B".repeat(200), budget: "$500K-$700K" },
});
assert.equal(clippedName.length <= 160, true);
assert.equal(clippedName.includes("760-555-1234"), true);
assert.equal(clippedName.includes("$500K-$700K"), true);
assert.equal(clippedName.endsWith("Text back in 5 min."), true);
assert.equal(clippedName.includes("A".repeat(200)), false);
assert.equal(clippedName.includes("B"), false);

assert.deepEqual(parseLeadAlertSmsRecipients(" one@example.test, , two@example.test ,"), [
	"one@example.test",
	"two@example.test",
]);
assert.deepEqual(parseLeadAlertSmsRecipients(undefined), []);
assert.deepEqual(parseLeadAlertSmsRecipients(null), []);
assert.deepEqual(parseLeadAlertSmsRecipients(""), []);
assert.deepEqual(parseLeadAlertSmsRecipients("   "), []);
assert.deepEqual(parseLeadAlertSmsRecipients(",,,"), []);

function captureConsole() {
	const logs: string[] = [];
	const errors: string[] = [];
	const originalLog = console.log;
	const originalError = console.error;
	const line = (args: unknown[]) => args.map((arg) => (typeof arg === "string" ? arg : JSON.stringify(arg))).join(" ");
	console.log = (...args: unknown[]) => {
		logs.push(line(args));
	};
	console.error = (...args: unknown[]) => {
		errors.push(line(args));
	};
	return {
		logs,
		errors,
		restore() {
			console.log = originalLog;
			console.error = originalError;
		},
	};
}

async function assertSmsDelivery() {
	const quiet = captureConsole();
	let calls = 0;
	try {
		for (const raw of [undefined, "", "  ,  ", ",,,"]) {
			await deliverLeadAlertSms(smsLead, { LEAD_ALERT_SMS_TO: raw, RESEND_API_KEY: "re_example" }, async () => {
				calls += 1;
				return new Response(null, { status: 200 });
			});
		}
		assert.equal(calls, 0);
		assert.deepEqual(quiet.errors, [
			"[lead-alert] sms not configured",
			"[lead-alert] sms not configured",
			"[lead-alert] sms not configured",
			"[lead-alert] sms not configured",
		]);
		assert.equal(quiet.logs.length, 0);
	} finally {
		quiet.restore();
	}

	const suppressed = captureConsole();
	calls = 0;
	try {
		for (const input of [
			{ ...smsLead, lead_name: "Test" },
			{ ...smsLead, lead_name: "  TEST  " },
			{ ...smsLead, hf_test: 1 },
			{ ...smsLead, journey: { ...smsLead.journey, hf_test: "1" } },
		]) {
			await deliverLeadAlertSms(input, { LEAD_ALERT_SMS_TO: "one@example.test", RESEND_API_KEY: "re_example" }, async () => {
				calls += 1;
				return new Response(null, { status: 200 });
			});
		}
		assert.equal(calls, 0);
		assert.deepEqual(suppressed.errors, []);
		assert.deepEqual(suppressed.logs, []);
	} finally {
		suppressed.restore();
	}

	const sent = captureConsole();
	const payloads: Array<Record<string, unknown>> = [];
	try {
		await deliverLeadAlertSms(
			smsLead,
			{
				LEAD_ALERT_SMS_TO: " one@example.test, , two@example.test ",
				RESEND_API_KEY: "re_example",
				RESEND_FROM: "Office <alerts@example.test>",
			},
			async (_url, init) => {
				payloads.push(JSON.parse(String(init.body)) as Record<string, unknown>);
				return new Response(null, { status: 200 });
			},
		);
		assert.equal(payloads.length, 1);
		assert.deepEqual(payloads[0].to, ["one@example.test", "two@example.test"]);
		assert.equal(payloads[0].subject, ".");
		assert.equal(payloads[0].text, smsBody);
		assert.equal("html" in payloads[0], false);
		assert.equal(payloads[0].from, "Office <alerts@example.test>");
		assert.equal(JSON.stringify(payloads[0].to).includes("760"), false);
		assert.deepEqual(sent.logs, ["[lead-alert] sms sent count=2"]);
		assert.equal(sent.logs.join(" ").includes("Jane"), false);
		assert.equal(sent.logs.join(" ").includes("760"), false);
		assert.equal(sent.errors.length, 0);
	} finally {
		sent.restore();
	}

	const rejected = captureConsole();
	try {
		await deliverLeadAlertSms(
			smsLead,
			{ LEAD_ALERT_SMS_TO: "one@example.test", RESEND_API_KEY: "re_example" },
			async () => new Response("no", { status: 422 }),
		);
		await deliverLeadAlertSms(
			smsLead,
			{ LEAD_ALERT_SMS_TO: "one@example.test", RESEND_API_KEY: "re_example" },
			async () => {
				throw new Error(smsBody);
			},
		);
		assert.deepEqual(rejected.errors, ["[lead-alert] sms provider rejected status=422", "[lead-alert] sms failed Error"]);
		const joined = rejected.errors.join(" ");
		assert.equal(joined.includes("Jane"), false);
		assert.equal(joined.includes("760"), false);
		assert.equal(joined.includes("Fallbrook"), false);
		assert.equal(joined.includes(smsBody), false);
		assert.equal(rejected.logs.length, 0);
	} finally {
		rejected.restore();
	}
}

async function assertSmsWaitsWithEmail() {
	let scheduled: (() => Promise<void>) | undefined;
	let releaseEmail: () => void = () => {};
	let releaseSms: () => void = () => {};
	let emailCalls = 0;
	let smsCalls = 0;
	const emailDelivery = new Promise<void>((resolve) => {
		releaseEmail = resolve;
	});
	const smsDelivery = new Promise<void>((resolve) => {
		releaseSms = resolve;
	});
	const quiet = captureConsole();
	try {
		scheduleLeadAlert(
			message,
			(task) => {
				scheduled = task;
			},
			() => {
				emailCalls += 1;
				return emailDelivery;
			},
			{
				input: smsLead,
				deliver: () => {
					smsCalls += 1;
					return smsDelivery;
				},
			},
		);
		assert.equal(typeof scheduled, "function");
		const pending = scheduled!();
		let settled = false;
		void pending.then(() => {
			settled = true;
		});
		assert.equal(emailCalls, 1);
		assert.equal(smsCalls, 1);
		releaseEmail();
		await Promise.resolve();
		await Promise.resolve();
		assert.equal(settled, false);
		releaseSms();
		await pending;
		assert.equal(settled, true);
	} finally {
		quiet.restore();
	}

	const noisy = captureConsole();
	let task: (() => Promise<void>) | undefined;
	try {
		scheduleLeadAlert(
			message,
			(scheduledTask) => {
				task = scheduledTask;
			},
			() => Promise.reject(new Error(smsBody)),
			{
				input: smsLead,
				deliver: () => Promise.reject(new Error(smsBody)),
			},
		);
		await task!();
	} finally {
		noisy.restore();
	}
	const joined = noisy.errors.join(" ");
	assert.equal(joined.includes("Jane"), false);
	assert.equal(joined.includes("760"), false);
	assert.equal(joined.includes(smsBody), false);
	assert.equal(noisy.errors.some((line) => line.startsWith("[lead-alert] failed")), true);
	assert.equal(noisy.errors.some((line) => line.startsWith("[lead-alert] sms failed")), true);
}

assertScheduleWaits()
	.then(() => assertSmsDelivery())
	.then(() => assertSmsWaitsWithEmail())
	.then(() => {
		console.log("leadAlert tests passed");
	})
	.catch((error: unknown) => {
		console.error(error);
		process.exit(1);
	});
