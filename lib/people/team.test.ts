import { strict as assert } from "node:assert";
import { normalizeRefCode } from "../referrals/model";
import { applyLeadAttribution } from "../leadStamp";
import {
  AGENT_SHARE_MESSAGE,
  TEAM_AGENTS,
  TEAM_LINE_DIGITS,
  TEAM_MODE_PASSCODE,
  agentByCode,
  agentShareUrl,
  contactFor,
  orderWithFeatured,
  teamPasscodeMatches,
} from "./team";

assert.equal(TEAM_AGENTS.length, 4);
for (const agent of TEAM_AGENTS) {
  assert.equal(normalizeRefCode(agent.code), agent.code);
  assert.equal(agentByCode(agent.code.toLowerCase())?.id, agent.id);
}
assert.equal(agentByCode("HF-DEMO42"), null);
assert.equal(contactFor(agentByCode("HF-KIENAN")).display, "442-436-8161");
assert.equal(contactFor(agentByCode("HF-KIENAN")).smsPhone, `+1${TEAM_LINE_DIGITS}`);
assert.equal(contactFor(agentByCode("HF-LEO")).display, "760-576-8447");
assert.equal(contactFor(agentByCode("HF-LEO")).tel, "tel:+17605768447");
assert.equal(contactFor(agentByCode("HF-LEVI")).display, "951-514-1058");
assert.equal(contactFor(agentByCode("HF-LEVI")).smsPhone, "+19515141058");
assert.equal(contactFor(agentByCode("HF-MICHAEL")).display, "713-501-2342");
assert.equal(contactFor(null).display, "442-436-8161");
assert.equal(teamPasscodeMatches(" hf-team "), true);
assert.equal(teamPasscodeMatches("nope"), false);
assert.equal(agentShareUrl(TEAM_AGENTS[1]), "https://www.thehomefront.ai/p/HF-LEO");
assert.deepEqual(
  orderWithFeatured([{ id: "kienan" }, { id: "leo" }, { id: "levi" }], "leo").map((item) => item.id),
  ["leo", "kienan", "levi"]
);
assert.equal(/\b(referral|refer|pre-approval|rate|\$)\b/i.test(AGENT_SHARE_MESSAGE), false);
assert.equal(TEAM_MODE_PASSCODE, "HF-TEAM");

const stamped = applyLeadAttribution({
  journey: { source: "contact", agent_code: "hf-leo" },
  refCode: "HF-DEMO42",
  cookieHeader: "hf_partner_code=HF-DEMO42; hf_agent_code=HF-LEVI",
  tcpaChecked: true,
  pageUrl: "https://www.thehomefront.ai/p/HF-LEO",
  ip: "127.0.0.1",
});
assert.equal(stamped.refCode, "HF-DEMO42");
assert.equal(stamped.journey.partner_code, "HF-DEMO42");
assert.equal(stamped.journey.agent_code, "HF-LEO");

const fromCookie = applyLeadAttribution({
  journey: { source: "contact" },
  refCode: null,
  cookieHeader: "hf_agent_code=HF-MICHAEL",
  tcpaChecked: false,
  pageUrl: null,
  ip: "127.0.0.1",
});
assert.equal(fromCookie.refCode, null);
assert.equal(fromCookie.journey.agent_code, "HF-MICHAEL");
assert.equal(fromCookie.journey.partner_code, undefined);

const junk = applyLeadAttribution({
  journey: { source: "contact", agent_code: "HF-NOPE" },
  refCode: null,
  cookieHeader: null,
  tcpaChecked: false,
  pageUrl: null,
  ip: "127.0.0.1",
});
assert.equal(junk.journey.agent_code, undefined);
