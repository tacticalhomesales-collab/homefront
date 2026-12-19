import { strict as assert } from "node:assert";
import { landingAttributionFromSearch, mergeLandingAttribution, rememberLandingAttribution } from "./landingAttribution";

const fromUrl = landingAttributionFromSearch("?gclid=TEST123&gbraid=GBRAID1&wbraid=WBRAID1&utm_source=google&utm_medium=cpc");
assert.equal(fromUrl.gclid, "TEST123");
assert.equal(fromUrl.gbraid, "GBRAID1");
assert.equal(fromUrl.wbraid, "WBRAID1");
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

const iphone = new Map<string, string>();
const iphoneStorage = {
	getItem: (key: string) => iphone.get(key) ?? null,
	setItem: (key: string, value: string) => {
		iphone.set(key, value);
	},
} as unknown as Storage;
rememberLandingAttribution("https://www.thehomefront.ai/consultation?offer=buyer&gbraid=GBRAID1&wbraid=WBRAID1", iphoneStorage);
rememberLandingAttribution("https://www.thehomefront.ai/consultation?offer=buyer", iphoneStorage);
const iphoneStored = JSON.parse(iphone.values().next().value as string) as { gbraid?: string; wbraid?: string };
assert.equal(iphoneStored.gbraid, "GBRAID1");
assert.equal(iphoneStored.wbraid, "WBRAID1");

const merged = mergeLandingAttribution(
	{ gclid: undefined, utm_source: "google", utm_medium: undefined },
	{ gclid: "TEST123", gbraid: "GBRAID1", wbraid: "WBRAID1", utm_source: "ignored" },
);
assert.equal(merged.gclid, "TEST123");
assert.equal(merged.gbraid, "GBRAID1");
assert.equal(merged.wbraid, "WBRAID1");
assert.equal(merged.utm_source, "google");

const full = {
	getItem: () => null,
	setItem: () => {
		throw new Error("quota");
	},
} as unknown as Storage;
rememberLandingAttribution("https://www.thehomefront.ai/consultation?gclid=TEST123&utm_source=google", full);

console.log("landingAttribution tests passed");
