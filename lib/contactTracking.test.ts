import { strict as assert } from "node:assert";
import { CONVERSION_SEND_TO, GA4_EVENT_NAMES, contactQueryIsSensitive, locationWithoutContactDetails, planContactEvents, planSiteEvent, trackGa4Event } from "./contactTracking";
import { LANDING_ATTR_KEY } from "./landingAttribution";

const smsLabel = "AW-18483340182/DcFGCNTeusodEJbHxe1E";
const callLabel = "AW-18483340182/d9xZCNfeusodEJbHxe1E";
const leadLabel = "AW-18483340182/zyRmCNbUuJMdEJbHxe1E";

assert.equal(CONVERSION_SEND_TO.sms, smsLabel);
assert.equal(CONVERSION_SEND_TO.call, callLabel);
assert.equal(CONVERSION_SEND_TO.lead, leadLabel);

const sms = planContactEvents("sms", { test: false });
assert.deepEqual(sms, [
  {
    name: "conversion",
    params: { send_to: smsLabel, transport_type: "beacon", value: 1, currency: "USD" },
  },
]);

const call = planContactEvents("call", { test: false, ga4Id: "G-TEST" });
assert.equal(call[0].params.send_to, callLabel);
assert.equal(call[0].params.transport_type, "beacon");
assert.deepEqual(call[1], {
  name: GA4_EVENT_NAMES.call,
  params: { send_to: "G-TEST", transport_type: "beacon" },
});

const lead = planContactEvents("lead", { test: false });
assert.equal(lead[0].name, "conversion");
assert.equal(lead[0].params.send_to, leadLabel);
assert.equal(lead.some(event => event.name === "form_submit"), false);

const leadClick = planContactEvents("lead", { test: false, clickIds: { gclid: "GCLID1", gbraid: "GB1", wbraid: "WB1" } });
assert.equal(leadClick[0].params.gclid, "GCLID1");
assert.equal(leadClick[0].params.gbraid, "GB1");
assert.equal(leadClick[0].params.wbraid, "WB1");
assert.equal(leadClick[0].params.send_to, leadLabel);

const testSms = planContactEvents("sms", { test: true });
assert.equal(testSms.length, 1);
assert.equal(testSms[0].name, "sms_tap");
assert.equal(testSms[0].params.hf_test, "1");
assert.equal(testSms[0].params.transport_type, "beacon");
assert.equal("send_to" in testSms[0].params, false);
assert.equal(JSON.stringify(testSms).includes("AW-"), false);

const testLead = planContactEvents("lead", { test: true, ga4Id: "G-TEST" });
assert.deepEqual(testLead, [
  {
    name: "form_submit",
    params: { transport_type: "beacon", hf_test: "1", send_to: "G-TEST" },
  },
]);
assert.equal(testLead.some(event => event.name === "conversion"), false);

const blankGa4 = planContactEvents("call", { test: true, ga4Id: "" });
assert.equal(blankGa4.length, 1);
assert.equal(blankGa4[0].name, "call_tap");
assert.equal("send_to" in blankGa4[0].params, false);

assert.equal(contactQueryIsSensitive("?utm_source=google&gclid=abc"), false);
assert.equal(contactQueryIsSensitive("?name=Ada&gclid=abc"), true);
assert.equal(contactQueryIsSensitive("phone=555"), true);
assert.equal(contactQueryIsSensitive("?Email=a@b.com"), true);
assert.equal(contactQueryIsSensitive("?lead_phone=1555&notes=hi"), true);
assert.equal(contactQueryIsSensitive("?offer=seller"), false);

const clean = "https://www.thehomefront.ai/contact?gclid=abc&offer=seller";
assert.equal(locationWithoutContactDetails(clean), clean);
const scrubbed = locationWithoutContactDetails("https://www.thehomefront.ai/contact?name=Ada+Smith&phone=4425550100&gclid=abc&email=a%40b.com");
assert.equal(scrubbed, "https://www.thehomefront.ai/contact?gclid=abc");
assert.equal(scrubbed.includes("Ada"), false);
assert.equal(scrubbed.includes("442"), false);
assert.equal(scrubbed.includes("email"), false);

const guarded = planContactEvents("lead", {
  test: false,
  ga4Id: "G-TEST",
  pageLocation: "https://www.thehomefront.ai/contact?gclid=abc",
});
assert.equal(guarded[0].name, "conversion");
assert.equal("page_location" in guarded[0].params, false);
assert.equal(guarded[1].params.page_location, "https://www.thehomefront.ai/contact?gclid=abc");
assert.equal(JSON.stringify(guarded).includes("Ada"), false);

const guardedTest = planContactEvents("lead", {
  test: true,
  ga4Id: "G-TEST",
  pageLocation: "https://www.thehomefront.ai/contact",
});
assert.equal(guardedTest[0].params.page_location, "https://www.thehomefront.ai/contact");
assert.equal(guardedTest[0].params.hf_test, "1");
assert.equal(guardedTest.some(event => event.name === "conversion"), false);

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

const landing = planSiteEvent(
	"page_view",
	"https://www.thehomefront.ai/real-estate/fallbrook?utm_source=google&utm_medium=cpc&utm_campaign=north_county_local&utm_term=fallbrook+real+estate&gclid=GCLID-TERM",
	null,
);
assert.equal(landing?.utm_term, "fallbrook real estate");
assert.equal(landing?.utm_source, "google");
assert.equal(landing?.path, "/real-estate/fallbrook");
memory.set(
	LANDING_ATTR_KEY,
	JSON.stringify({
		gclid: "GCLID-TERM",
		utm_source: "google",
		utm_medium: "cpc",
		utm_campaign: "north_county_local",
		utm_term: "fallbrook real estate",
	}),
);

const later = planSiteEvent("scroll_depth", "https://www.thehomefront.ai/buying", null);
assert.equal(later?.utm_term, "fallbrook real estate");
assert.equal(later?.gclid, "GCLID-TERM");
assert.equal(later?.event_type, "scroll_depth");

const exitLater = planSiteEvent("page_exit", "https://www.thehomefront.ai/sell", null);
assert.equal(exitLater?.utm_term, "fallbrook real estate");
assert.equal(exitLater?.path, "/sell");

const tapLater = planSiteEvent("text_tap", "https://www.thehomefront.ai/consultation?offer=buyer", null);
assert.equal(tapLater?.utm_term, "fallbrook real estate");

const blankTerm = planSiteEvent("page_view", "https://www.thehomefront.ai/?utm_source=google&utm_term=+++", null);
assert.equal(blankTerm?.utm_term, "fallbrook real estate");

const adminPlan = planSiteEvent("page_view", "https://www.thehomefront.ai/admin", null);
assert.equal(adminPlan, null);

const testPlan = planSiteEvent("page_view", "https://www.thehomefront.ai/consultation?hf_test=1&utm_term=fallbrook+real+estate", null);
assert.equal(testPlan?.utm_term, "fallbrook real estate");

assert.equal(typeof trackGa4Event, "function");

console.log("contactTracking tests passed");
