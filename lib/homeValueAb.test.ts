import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import {
	assignHomeValueAbVariant,
	homeValueAbCookieHeader,
	homeValueAbOverride,
	homeValueAbShowsEstimate,
	resolveHomeValueAbVariant,
	HOME_VALUE_AB_REQUEST_HEADING,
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
assert.equal(homeValueAbCookieHeader("request", true).includes("hf_hv_ab=request"), true);
assert.equal(homeValueAbCookieHeader("request", true).includes("Max-Age=7776000"), true);

const form = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
assert.equal(form.includes("homeValueAbShowsEstimate"), true);
assert.equal(form.includes("HOME_VALUE_AB_REQUEST_HEADING"), true);
assert.equal(form.includes("HOME_VALUE_AB_VIEW_FORM"), true);
assert.equal(form.includes("HOME_VALUE_AB_ADDRESS_FORM"), true);
assert.equal(form.includes("HOME_VALUE_AB_LEAD_FORM"), true);
assert.equal(form.includes('logSiteEvent("address_captured", { form: HOME_VALUE_AB_ADDRESS_FORM, variant })'), true);
assert.equal(form.includes("homeValueAbShowsEstimate(variant) && estimate"), true);
const requestSection = form.split('data-hf-hv-request=""')[1]?.split("</section>")[0] || "";
assert.equal(requestSection.includes("HOME_VALUE_AB_REQUEST_HEADING"), true);
assert.equal(requestSection.includes("money("), false);
assert.equal(requestSection.includes("$"), false);
assert.equal(form.includes('variant === "request" ? (\n\t\t\t\t\t\t\t\t<p className="mt-1.5 text-[16px] font-extrabold leading-tight text-white">{HOME_VALUE_AB_REQUEST_HEADING}</p>'), true);
assert.equal(form.includes("Get your in-depth market analysis") || form.includes("HOME_VALUE_AB_REQUEST_HEADING"), true);
assert.equal(form.includes("no obligation"), false);

console.log("homeValue A/B tests passed");
