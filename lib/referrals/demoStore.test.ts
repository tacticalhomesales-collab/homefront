import { strict as assert } from "node:assert";
import {
  createSeedDemo,
  demoDashboard,
  findDemoPartner,
  recordDemoClick,
  registerDemoPartner,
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
