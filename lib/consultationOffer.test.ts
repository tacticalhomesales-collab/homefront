import { strict as assert } from "node:assert";
import { consultationOfferHref } from "./consultationOffer";

assert.equal(consultationOfferHref("seller", ""), "/consultation?offer=seller");
assert.equal(consultationOfferHref("buyer", "?"), "/consultation?offer=buyer");

const carried = consultationOfferHref(
	"seller",
	"?utm_source=google&utm_medium=cpc&utm_campaign=fallbrook&utm_content=ad&utm_term=citro%20fallbrook&gclid=GCLID-SECRET&gbraid=gb&wbraid=wb&gad_source=1&gad_campaignid=9&hf_test=1&name=Ada&phone=555&email=a@b.c&offer=buyer",
);
const params = new URLSearchParams(carried.split("?")[1]);
assert.equal(params.get("offer"), "seller");
assert.equal(params.get("utm_source"), "google");
assert.equal(params.get("utm_medium"), "cpc");
assert.equal(params.get("utm_campaign"), "fallbrook");
assert.equal(params.get("utm_content"), "ad");
assert.equal(params.get("utm_term"), "citro fallbrook");
assert.equal(params.get("gclid"), "GCLID-SECRET");
assert.equal(params.get("gbraid"), "gb");
assert.equal(params.get("wbraid"), "wb");
assert.equal(params.get("gad_source"), "1");
assert.equal(params.get("gad_campaignid"), "9");
assert.equal(params.get("hf_test"), "1");
assert.equal(params.get("name"), null);
assert.equal(params.get("phone"), null);
assert.equal(params.get("email"), null);
assert.equal(carried.includes("Ada"), false);

assert.equal(consultationOfferHref("buyer", "?gclid=abc").includes("offer=buyer"), true);
assert.equal(consultationOfferHref("buyer", "?gclid=abc").includes("gclid=abc"), true);

const long = "x".repeat(250);
const clipped = new URLSearchParams(consultationOfferHref("seller", `?utm_source=${long}`).split("?")[1]);
assert.equal(clipped.get("utm_source")?.length, 200);

console.log("consultation offer tests passed");
