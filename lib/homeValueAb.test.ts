import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import {
	assignHomeValueAbVariant,
	homeValueAbCookieHeader,
	homeValueAbOverride,
	homeValueAbShowsEstimate,
	resolveHomeValueAbVariant,
	HOME_VALUE_AB_REQUEST_HEADING,
	HOME_VALUE_AB_REQUEST_HERO_ONE,
	HOME_VALUE_AB_REQUEST_HERO_TWO,
	homeValueAbRequestNote,
} from "./homeValueAb";

assert.equal(assignHomeValueAbVariant(() => 0.1), "instant");
assert.equal(assignHomeValueAbVariant(() => 0.5), "request");
assert.equal(homeValueAbOverride("instant"), "instant");
assert.equal(homeValueAbOverride("request"), "request");
assert.equal(homeValueAbOverride("other"), null);
assert.equal(resolveHomeValueAbVariant({ override: "request", cookie: "instant", random: () => 0 }), "request");
assert.equal(resolveHomeValueAbVariant({ override: "instant", cookie: "request", random: () => 0.9 }), "instant");
assert.equal(resolveHomeValueAbVariant({ cookie: "request", random: () => 0 }), "request");
assert.equal(resolveHomeValueAbVariant({ cookie: "instant", random: () => 0.9 }), "instant");
assert.equal(resolveHomeValueAbVariant({ random: () => 0.2 }), "instant");
assert.equal(resolveHomeValueAbVariant({ random: () => 0.8 }), "request");
assert.equal(homeValueAbShowsEstimate("instant"), true);
assert.equal(homeValueAbShowsEstimate("request"), false);
assert.equal(HOME_VALUE_AB_REQUEST_HEADING, "Get your in-depth market analysis");
assert.equal(HOME_VALUE_AB_REQUEST_HERO_ONE, "Your In-Depth");
assert.equal(HOME_VALUE_AB_REQUEST_HERO_TWO, "Home Analysis");
assert.equal(homeValueAbRequestNote(null).includes("Instant"), false);
assert.equal(homeValueAbRequestNote({ city: "Boardman", state: "OR" }), "In-depth analysis for Boardman, OR & nationwide");
assert.equal(homeValueAbCookieHeader("request", true).includes("hf_hv_ab=request"), true);
assert.equal(homeValueAbCookieHeader("request", true).includes("Max-Age=7776000"), true);

const form = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
assert.equal(form.includes("homeValueAbShowsEstimate"), true);
assert.equal(form.includes("HOME_VALUE_AB_REQUEST_HEADING"), true);
assert.equal(form.includes("HOME_VALUE_AB_VIEW_FORM"), true);
assert.equal(form.includes("HOME_VALUE_AB_ADDRESS_FORM"), true);
assert.equal(form.includes("HOME_VALUE_AB_LEAD_FORM"), true);
assert.equal(form.includes('logSiteEvent("address_captured", { form: HOME_VALUE_AB_ADDRESS_FORM, variant })'), true);
assert.equal(form.includes("HOME_VALUE_AB_REQUEST_HERO_ONE"), true);
assert.equal(form.includes("HOME_VALUE_AB_REQUEST_HERO_TWO"), true);
assert.equal(form.includes("submitRequest"), true);
assert.equal(form.includes("HOME_VALUE_AB_REQUEST_CONTACT_HELP"), true);
assert.equal(form.includes("HOME_VALUE_AB_REQUEST_PHONE_LABEL"), true);
assert.equal(form.includes("resolveLeadContact(phone, email).ok"), true);
assert.equal(form.includes("SELLER_SUBMIT_LABEL"), true);
assert.equal(form.includes("SELLER_CONSENT_SHORT"), true);
assert.equal(form.includes("homeValueAbRequestNote"), true);
assert.equal(form.includes("homeValueAbShowsEstimate(variant) && estimate"), true);
const requestLanding = form.split('variant === "request" ? (')[1]?.split(") : (")[0] || "";
assert.equal(requestLanding.includes("Instant"), false);
assert.equal(requestLanding.includes("Email (optional)"), false);
assert.equal(requestLanding.includes("Phone (optional"), false);
assert.equal(requestLanding.includes("HOME_VALUE_AB_REQUEST_CONTACT_HELP"), true);
assert.equal(requestLanding.includes("Name"), true);
assert.equal(requestLanding.includes("optional"), false);
assert.equal(form.includes("sellLeadName(name)"), true);
assert.equal(form.includes("order-2"), true);
assert.equal(form.includes("no obligation"), false);

console.log("homeValue A/B tests passed");
