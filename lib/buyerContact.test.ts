import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { resolveBuyerContact } from "./buyerContact";
import { BUYER_BENEFIT_LINE, BUYER_TOWN_CONSENT, BUYER_TOWN_PROMPT, BUYER_TOWNS, buyerTownSubmitLabel } from "./buyerLanding";

assert.deepEqual([...BUYER_TOWNS], ["Fallbrook", "Bonsall", "Temecula", "Oceanside", "Vista", "Carlsbad", "San Marcos", "Other"]);
assert.equal(BUYER_TOWN_PROMPT, "Which town are you looking in?");
assert.equal(buyerTownSubmitLabel("Fallbrook"), "Send me homes in Fallbrook");
assert.equal(/\bfree\b|no[- ]obligation|local realtor/i.test(`${BUYER_BENEFIT_LINE}\n${BUYER_TOWN_CONSENT}\n${buyerTownSubmitLabel("Vista")}`), false);
assert.equal(BUYER_TOWN_CONSENT.includes("call or text"), true);

assert.deepEqual(resolveBuyerContact("Ada", "(442) 436-8161"), { ok: true, name: "Ada", phone: "4424368161", email: null });
assert.deepEqual(resolveBuyerContact("Ada", "ada@example.com"), { ok: true, name: "Ada", phone: "", email: "ada@example.com" });
assert.equal(resolveBuyerContact("", "4424368161").ok, false);
assert.equal(resolveBuyerContact("Ada", "123").ok, false);

const buyerPage = readFileSync(new URL("../components/site/BuyerTextLanding.tsx", import.meta.url), "utf8");
const chrome = readFileSync(new URL("../components/site/BuyerLandingChrome.tsx", import.meta.url), "utf8");
assert.equal(buyerPage.includes("Which town are you looking in?") || buyerPage.includes("BUYER_TOWN_PROMPT"), true);
assert.equal(buyerPage.includes('logSiteEvent("form_start"'), true);
assert.equal(buyerPage.includes('trackContactAction("lead")'), true);
assert.equal(chrome.includes("formFirst"), true);
assert.equal(buyerPage.includes("on screen"), false);

console.log("buyer contact tests passed");
