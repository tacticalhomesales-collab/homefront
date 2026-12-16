import { strict as assert } from "node:assert";
import { CONVERSION_SEND_TO, GA4_EVENT_NAMES, applyStoredLanding, contactQueryIsSensitive, locationWithoutContactDetails, planContactEvents, planSiteEvent } from "./contactTracking";
import { siteEventFromLocation } from "./siteEvent";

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

const bareTap = siteEventFromLocation("text_tap", "https://www.thehomefront.ai/consultation?offer=seller", null);
assert.ok(bareTap);
const withLanding = applyStoredLanding(
	bareTap,
	{ utm_source: "email", utm_medium: "email", utm_campaign: "seller_day4", lid: "HF-TEST1" },
	"https://www.thehomefront.ai/consultation?offer=seller",
);
assert.equal(withLanding.utm_campaign, "seller_day4");
assert.equal(withLanding.utm_source, "email");
assert.equal(withLanding.metadata.lid, "HF-TEST1");
assert.equal(JSON.stringify(withLanding).includes("test@"), false);

const callTap = planSiteEvent(
	"call_tap",
	"https://www.thehomefront.ai/consultation?offer=seller&utm_source=email&utm_medium=email&utm_campaign=seller_day4&lid=HF-TEST1&hf_test=1",
	null,
	null,
);
assert.equal(callTap?.utm_campaign, "seller_day4");
assert.equal(callTap?.metadata.lid, "HF-TEST1");
assert.equal(callTap?.event_type, "call_tap");

const privateLid = applyStoredLanding(bareTap, { lid: "test@example.com" }, "https://www.thehomefront.ai/consultation?lid=4425550100");
assert.equal(privateLid.metadata.lid, undefined);
assert.equal(JSON.stringify(privateLid).includes("example.com"), false);
assert.equal(JSON.stringify(privateLid).includes("4425550100"), false);

console.log("contactTracking tests passed");
