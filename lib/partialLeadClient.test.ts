import { strict as assert } from "node:assert";
import { parsePartialLead } from "./partialLead";

const memory = new Map<string, string>();
const sessionStorageMock = {
	getItem: (key: string) => memory.get(key) ?? null,
	setItem: (key: string, value: string) => {
		memory.set(key, value);
	},
	removeItem: (key: string) => {
		memory.delete(key);
	},
};

Object.defineProperty(globalThis, "sessionStorage", { value: sessionStorageMock, configurable: true });
Object.defineProperty(globalThis, "window", { value: globalThis, configurable: true });
Object.defineProperty(globalThis, "location", {
	value: {
		href: "https://www.thehomefront.ai/consultation?offer=seller",
		pathname: "/consultation",
		search: "?offer=seller",
	},
	configurable: true,
});
Object.defineProperty(globalThis, "document", {
	value: {
		visibilityState: "visible",
		addEventListener: () => {},
		removeEventListener: () => {},
	},
	configurable: true,
});
if (typeof globalThis.addEventListener !== "function") {
	Object.defineProperty(globalThis, "addEventListener", { value: () => {}, configurable: true });
	Object.defineProperty(globalThis, "removeEventListener", { value: () => {}, configurable: true });
}

const beaconReads: Promise<string>[] = [];
const fetchBodies: string[] = [];
let beaconAccepts = true;

Object.defineProperty(globalThis, "navigator", {
	value: {
		sendBeacon: (_url: string, data: Blob) => {
			if (!beaconAccepts) return false;
			beaconReads.push(data.text());
			return true;
		},
		userAgent: "Mozilla/5.0",
	},
	configurable: true,
});

Object.defineProperty(globalThis, "fetch", {
	value: async (_url: string, init?: { body?: string }) => {
		if (typeof init?.body === "string") fetchBodies.push(init.body);
		return new Response(JSON.stringify({ ok: true, stored: true, created: true }), {
			status: 200,
			headers: { "Content-Type": "application/json" },
		});
	},
	configurable: true,
});

async function takeBeaconBodies(): Promise<string[]> {
	const bodies = await Promise.all(beaconReads);
	beaconReads.length = 0;
	return bodies;
}

async function runLeaveFlushTests() {
	const { flushPartialLeadBeacon, flushPendingPartialLeads, schedulePartialLeadSave, bindPartialPageExit } = await import(
		"./partialLeadClient"
	);

	flushPartialLeadBeacon("seller", {
		email: "leave.behind@example.com",
		phone: "4425550199",
		address: "100 Test Street, Fallbrook, CA",
	});
	const leaveBodies = await takeBeaconBodies();
	assert.equal(leaveBodies.length, 1);
	const leavePayload = JSON.parse(leaveBodies[0] || "") as Record<string, unknown>;
	assert.equal(leavePayload.email, "leave.behind@example.com");
	assert.equal(leavePayload.phone, "4425550199");
	assert.equal(leavePayload.form_name, "seller");
	assert.equal(leavePayload.submitted, false);
	assert.equal(leavePayload.idle_alert, false);
	const parsed = parsePartialLead(leavePayload, "https://www.thehomefront.ai/api/partial-lead");
	assert.equal(parsed.ok && !parsed.skipped && parsed.row.email, "leave.behind@example.com");
	assert.equal(parsed.ok && !parsed.skipped && parsed.row.phone, "4425550199");

	const timer = { current: null as number | null };
	schedulePartialLeadSave(
		"buyer",
		{ name: "Ada", email: "ada.leave@example.com" },
		timer,
	);
	assert.notEqual(timer.current, null);
	flushPendingPartialLeads();
	const pendingBodies = await takeBeaconBodies();
	assert.equal(timer.current, null);
	assert.equal(pendingBodies.length, 1);
	const pendingPayload = JSON.parse(pendingBodies[0] || "") as Record<string, unknown>;
	assert.equal(pendingPayload.email, "ada.leave@example.com");
	assert.equal(pendingPayload.form_name, "buyer");
	const pendingParsed = parsePartialLead(pendingPayload, "https://www.thehomefront.ai/api/partial-lead");
	assert.equal(pendingParsed.ok && !pendingParsed.skipped, true);

	fetchBodies.length = 0;
	beaconAccepts = false;
	flushPartialLeadBeacon("home_value", { address: "200 Fallback Ave, Fallbrook, CA" });
	const fallbackBodies = await takeBeaconBodies();
	assert.equal(fallbackBodies.length, 0);
	assert.equal(fetchBodies.length, 1);
	const fallbackPayload = JSON.parse(fetchBodies[0] || "") as Record<string, unknown>;
	assert.equal(fallbackPayload.address, "200 Fallback Ave, Fallbrook, CA");
	assert.equal(parsePartialLead(fallbackPayload, "https://www.thehomefront.ai/api/partial-lead").ok, true);

	let registered = 0;
	const unbind = bindPartialPageExit(() => {
		registered += 1;
	});
	flushPendingPartialLeads();
	assert.equal(registered, 1);
	unbind();
	flushPendingPartialLeads();
	assert.equal(registered, 1);
}

runLeaveFlushTests()
	.then(() => {
		console.log("partialLeadClient tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
