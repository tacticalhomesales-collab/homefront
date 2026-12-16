import { strict as assert } from "node:assert";
import { landingAttributionFromSearch, mergeLandingAttribution, rememberLandingAttribution } from "./landingAttribution";

const fromUrl = landingAttributionFromSearch("?gclid=TEST123&utm_source=google&utm_medium=cpc");
assert.equal(fromUrl.gclid, "TEST123");
assert.equal(fromUrl.utm_source, "google");

const memory = new Map<string, string>();
const storage = {
	getItem: (key: string) => memory.get(key) ?? null,
	setItem: (key: string, value: string) => {
		memory.set(key, value);
	},
} as unknown as Storage;

rememberLandingAttribution("https://www.thehomefront.ai/consultation?offer=buyer&gclid=TEST123&utm_source=google", storage);
rememberLandingAttribution("https://www.thehomefront.ai/consultation?offer=buyer&utm_source=google", storage);
const stored = JSON.parse(memory.values().next().value as string) as { gclid?: string; utm_source?: string };
assert.equal(stored.gclid, "TEST123");
assert.equal(stored.utm_source, "google");

const merged = mergeLandingAttribution(
	{ gclid: undefined, utm_source: "google", utm_medium: undefined },
	{ gclid: "TEST123", utm_source: "ignored" },
);
assert.equal(merged.gclid, "TEST123");
assert.equal(merged.utm_source, "google");

const full = {
	getItem: () => null,
	setItem: () => {
		throw new Error("quota");
	},
} as unknown as Storage;
rememberLandingAttribution("https://www.thehomefront.ai/consultation?gclid=TEST123&utm_source=google", full);

const firstTouch = new Map<string, string>();
const firstStorage = {
	getItem: (key: string) => firstTouch.get(key) ?? null,
	setItem: (key: string, value: string) => {
		firstTouch.set(key, value);
	},
} as unknown as Storage;
rememberLandingAttribution(
	"https://www.thehomefront.ai/consultation?offer=seller&utm_source=email&utm_medium=email&utm_campaign=seller_day4&lid=HF-TEST1",
	firstStorage,
);
rememberLandingAttribution(
	"https://www.thehomefront.ai/consultation?utm_campaign=later&lid=HF-OTHER&gclid=CLICK",
	firstStorage,
);
const kept = JSON.parse(firstTouch.values().next().value as string) as { utm_campaign?: string; lid?: string; gclid?: string };
assert.equal(kept.utm_campaign, "seller_day4");
assert.equal(kept.lid, "HF-TEST1");
assert.equal(kept.gclid, "CLICK");

const dropped = new Map<string, string>();
const dropStorage = {
	getItem: (key: string) => dropped.get(key) ?? null,
	setItem: (key: string, value: string) => {
		dropped.set(key, value);
	},
} as unknown as Storage;
rememberLandingAttribution("https://www.thehomefront.ai/consultation?lid=not-a-code&utm_campaign=seller_day4", dropStorage);
const campaignOnly = JSON.parse(dropped.values().next().value as string) as { lid?: string; utm_campaign?: string };
assert.equal(campaignOnly.utm_campaign, "seller_day4");
assert.equal(campaignOnly.lid, undefined);
rememberLandingAttribution("https://www.thehomefront.ai/consultation?lid=ada@example.com", dropStorage);
assert.equal(JSON.parse(dropped.values().next().value as string).lid, undefined);

console.log("landingAttribution tests passed");
