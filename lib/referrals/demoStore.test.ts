import { strict as assert } from "node:assert";
import { FINANCING_EARLY_LIST, FINANCING_TALK_LINE } from "../compliance";
import { consumerLeadJourney } from "./consumerJourney";
import {
  CONSUMER_SELF_ID,
  createSeedDemo,
  demoDashboard,
  ensureConsumerShareCode,
  findDemoPartner,
  recordDemoClick,
  registerDemoPartner,
  submitConsumerRequest,
} from "./demoStore";

const seed = createSeedDemo();
assert.equal(findDemoPartner(seed, "hf-demo42")?.displayName, "Alex Rivera");
assert.equal(findDemoPartner(seed, "NOPE"), null);
assert.equal(recordDemoClick(seed, "not-a-code"), null);

const clicked = recordDemoClick(seed, "HF-DEMO42", new Date("2026-12-12T12:00:00.000Z"));
assert.ok(clicked);
assert.equal(demoDashboard(clicked, "partner-alex")?.stats.clicks, 9);

const registered = registerDemoPartner(
  seed,
  {
    displayName: "Jamie Cole",
    businessName: "Pendleton Referrals",
    role: "veteran",
    email: "jamie@example.com",
    phone: "(442) 555-0199",
    password: "homefront",
    referredByCode: "HF-DEMO42",
    tcpaAccepted: true,
  },
  new Date("2026-12-12T18:00:00.000Z"),
  "HF-NEW123"
);
assert.equal(registered.ok, true);
if (!registered.ok) throw new Error("expected registration");
assert.equal(registered.partner.refCode, "HF-NEW123");
assert.equal(registered.partner.referredBy, "HF-DEMO42");

const alex = demoDashboard(registered.db, "partner-alex");
assert.equal(alex?.stats.signups, 4);
assert.equal(alex?.leads[0]?.displayName, "Jamie Cole");
assert.equal(alex?.leads.some((lead) => lead.displayName === "Jordan Hale"), true);

const jamie = demoDashboard(registered.db, registered.partner.id);
assert.equal(jamie?.stats.signups, 0);
assert.equal(jamie?.referrer?.displayName, "Alex Rivera");
assert.equal(jamie?.partner.phone, "4425550199");

const duplicate = registerDemoPartner(registered.db, {
  displayName: "Jamie Cole",
  role: "veteran",
  email: "jamie@example.com",
  phone: "4425550199",
  password: "homefront",
  tcpaAccepted: true,
});
assert.equal(duplicate.ok, false);

const missing = registerDemoPartner(seed, {
  displayName: "A",
  role: "agent",
  email: "a@example.com",
  phone: "4425550100",
  password: "homefront",
});
assert.equal(missing.ok, false);

const before = demoDashboard(seed, "partner-alex");
const homeValue = submitConsumerRequest(seed, {
  kind: "home_value",
  name: "Sam Ortiz",
  phone: "(442) 555-0177",
  partnerCode: "hf-demo42",
  tcpaAccepted: true,
});
assert.equal(homeValue.ok, true);
if (!homeValue.ok) throw new Error("expected home value request");
const afterValue = demoDashboard(homeValue.db, "partner-alex");
assert.equal(afterValue?.stats.clicks, before?.stats.clicks);
assert.equal(afterValue?.stats.installs, before?.stats.installs);
assert.equal(afterValue?.stats.signups, (before?.stats.signups || 0) + 1);
assert.equal(afterValue?.leads[0]?.displayName, "Sam Ortiz");
assert.equal(homeValue.partnerCode, "HF-DEMO42");

const unlinked = submitConsumerRequest(seed, {
  kind: "homes_for_sale",
  name: "Sam Ortiz",
  phone: "4425550177",
  partnerCode: null,
  tcpaAccepted: true,
});
assert.equal(unlinked.ok, true);
if (!unlinked.ok) throw new Error("expected unlinked request");
assert.equal(unlinked.partnerCode, null);
assert.equal(demoDashboard(unlinked.db, "partner-alex")?.stats.signups, before?.stats.signups);

const ready = submitConsumerRequest(homeValue.ok ? homeValue.db : seed, {
  kind: "buy_readiness",
  name: "Alex Kim",
  phone: "4425550166",
  partnerCode: "HF-DEMO42",
  tcpaAccepted: true,
});
assert.equal(ready.ok, true);
if (!ready.ok) throw new Error("expected readiness request");
const afterReady = demoDashboard(ready.db, "partner-alex");
assert.equal(afterReady?.stats.clicks, before?.stats.clicks);
assert.equal(afterReady?.stats.installs, before?.stats.installs);
assert.equal(afterReady?.stats.signups, (before?.stats.signups || 0) + 2);
assert.equal(afterReady?.leads.some((lead) => lead.displayName === "Alex Kim"), true);

const noConsent = submitConsumerRequest(seed, {
  kind: "question",
  name: "Sam Ortiz",
  phone: "4425550177",
  partnerCode: "HF-DEMO42",
  tcpaAccepted: false,
});
assert.equal(noConsent.ok, false);

const shared = ensureConsumerShareCode(seed, new Date("2026-12-12T12:00:00Z"), "HF-SHARE1");
assert.equal(shared.code, "HF-SHARE1");
assert.notEqual(shared.code, "HF-DEMO42");
const again = ensureConsumerShareCode(shared.db, new Date(), "HF-OTHER1");
assert.equal(again.code, "HF-SHARE1");
assert.equal(again.db.partners.filter((partner) => partner.id === CONSUMER_SELF_ID).length, 1);

const fromFriend = submitConsumerRequest(shared.db, {
  kind: "market_analysis",
  name: "Riley Cho",
  phone: "4425550199",
  partnerCode: shared.code,
  tcpaAccepted: true,
});
assert.equal(fromFriend.ok, true);
if (!fromFriend.ok) throw new Error("expected a friend request");
const selfBoard = demoDashboard(fromFriend.db, CONSUMER_SELF_ID);
const alexAfterFriend = demoDashboard(fromFriend.db, "partner-alex");
assert.equal(selfBoard?.stats.signups, 1);
assert.equal(selfBoard?.leads[0]?.displayName, "Riley Cho");
assert.equal(alexAfterFriend?.stats.clicks, before?.stats.clicks);
assert.equal(alexAfterFriend?.stats.installs, before?.stats.installs);
assert.equal(alexAfterFriend?.stats.signups, before?.stats.signups);

const financing = submitConsumerRequest(seed, {
  kind: "financing",
  name: "Jordan Hale",
  phone: "4425550108",
  email: "jordan@example.com",
  partnerCode: "HF-DEMO42",
  agentCode: "HF-LEO",
  note: "Goal: Buy a home · Timeline: A few months",
  tcpaAccepted: true,
});
assert.equal(financing.ok, true);
if (!financing.ok) throw new Error("expected a financing request");
assert.equal(financing.db.requests?.find((item) => item.kind === "financing")?.note?.includes("Goal: Buy a home"), true);
assert.equal(financing.db.requests?.find((item) => item.kind === "financing")?.agentCode, "HF-LEO");
const financingJourney = consumerLeadJourney({
  kind: "financing",
  note: "Goal: Buy a home",
  shareCode: "HF-SHARE1",
  agentCode: "HF-LEO",
  partnerCode: "HF-DEMO42",
});
assert.equal(financingJourney.kind, "financing");
assert.equal(financingJourney.intent, "financing");
assert.equal(financingJourney.agent_code, "HF-LEO");
assert.equal(financingJourney.partner_code, "HF-DEMO42");
assert.equal(FINANCING_EARLY_LIST, "Mortgage services, coming in 2027. Get on the early list and we'll reach out when we launch.");
assert.equal(FINANCING_TALK_LINE, "Talk to Kienan about financing");
assert.equal(/loan application|pre-approval|pre-qualify|APR|\$/i.test(FINANCING_EARLY_LIST + FINANCING_TALK_LINE), false);

console.log("demo store tests passed");
console.log(
  JSON.stringify(
    {
      seedCode: "HF-DEMO42",
      afterSignup: alex?.leads.map((lead) => lead.displayName),
    },
    null,
    2
  )
);
