import { strict as assert } from "node:assert";
import { CONVERSION_SEND_TO, GA4_EVENT_NAMES, planContactEvents } from "./contactTracking";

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

console.log("contactTracking tests passed");
