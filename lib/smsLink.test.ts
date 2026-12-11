import { strict as assert } from "node:assert";
import { SMS_DRAFTS, detectSmsPlatform, smsHref, smsOfferFromParams } from "./smsLink";

const seller = "Hi, I'd like to know what my home is worth.";
const sellerEncoded = "Hi%2C%20I%27d%20like%20to%20know%20what%20my%20home%20is%20worth.";

assert.equal(SMS_DRAFTS.seller, seller);
assert.equal(SMS_DRAFTS.buyer, "Hi, I'd like a list of homes for sale in my area.");
assert.equal(SMS_DRAFTS.general, "Hi, I have a real estate question.");

for (const draft of Object.values(SMS_DRAFTS)) {
  assert.equal(/\b(homefront|kienan|wubs)\b/i.test(draft), false);
  assert.equal(draft.includes("+"), false);
}

assert.equal(smsHref(seller, "ios"), `sms:+14424368161?&body=${sellerEncoded}`);
assert.equal(smsHref(seller, "android"), `sms:+14424368161?body=${sellerEncoded}`);
assert.equal(smsHref(seller), `sms:+14424368161?&body=${sellerEncoded}`);

for (const platform of ["ios", "android"] as const) {
  const href = smsHref(SMS_DRAFTS.buyer, platform);
  const marker = platform === "android" ? "?body=" : "?&body=";
  assert.equal(decodeURIComponent(href.split(marker)[1]), SMS_DRAFTS.buyer);
  assert.equal(href.includes(" "), false);
  assert.equal(href.includes("+"), true);
  assert.equal(href.split("+").length, 2);
}

assert.equal(detectSmsPlatform("Mozilla/5.0 (Linux; Android 14)"), "android");
assert.equal(detectSmsPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)"), "ios");
assert.equal(detectSmsPlatform(undefined), "ios");

assert.equal(smsOfferFromParams("seller"), "seller");
assert.equal(smsOfferFromParams("buyer", "seller"), "buyer");
assert.equal(smsOfferFromParams("general", "seller"), "seller");
assert.equal(smsOfferFromParams(null, "buyer"), "buyer");
assert.equal(smsOfferFromParams(null, "home_valuation"), "general");
assert.equal(smsOfferFromParams("nope", "seller"), "seller");
assert.equal(smsOfferFromParams(undefined, "generic"), "general");

assert.throws(() => smsHref("Hi HomeFront, I have a question."), /HomeFront/);
assert.throws(() => smsHref("Hi, this is Kienan."), /name or HomeFront/);

console.log("smsLink tests passed");
