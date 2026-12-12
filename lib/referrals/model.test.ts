import { strict as assert } from "node:assert";
import { isPartnerOrigin } from "./http";
import { buildContactHash, referralFingerprint } from "./fingerprint";
import {
  buildHomePlanUrl,
  buildPartnerShareUrl,
  buildPlayStoreUrl,
  generatePartnerCode,
  isOwnAvatarPath,
  normalizeProductType,
  normalizeRefCode,
  parseInstallReferrer,
  pickDeferredMatch,
  refCodeFromUrl,
  sanitizeLandingPath,
} from "./model";

assert.equal(normalizeRefCode("  hf-ab12cd "), "HF-AB12CD");
assert.equal(normalizeRefCode("ab12"), "AB12");
assert.equal(normalizeRefCode("a1"), null);
assert.equal(normalizeRefCode("../HF-AB12CD"), null);
assert.equal(normalizeRefCode("HF AB12"), null);
assert.equal(normalizeRefCode(""), null);
assert.equal(normalizeProductType("mortgage"), "mortgage");
assert.equal(normalizeProductType("anything-else"), "real_estate");
assert.equal(normalizeProductType(null), "real_estate");

const generated = generatePartnerCode();
assert.equal(normalizeRefCode(generated), generated);
assert.equal(generated.startsWith("HF-"), true);
assert.equal(generated.length, 9);

assert.equal(buildPartnerShareUrl("HF-AB12CD"), "https://www.thehomefront.ai/p/HF-AB12CD");
assert.equal(
  buildPartnerShareUrl("HF-AB12CD", "mortgage"),
  "https://www.thehomefront.ai/p/HF-AB12CD?product=mortgage"
);
assert.equal(buildHomePlanUrl("HF-AB12CD"), "https://www.thehomefront.ai/?ref=HF-AB12CD");
assert.equal(
  buildPlayStoreUrl("HF-AB12CD"),
  "https://play.google.com/store/apps/details?id=ai.thehomefront.app&referrer=ref%3DHF-AB12CD%26product%3Dreal_estate"
);
assert.equal(parseInstallReferrer("ref=HF-AB12CD&product=real_estate").refCode, "HF-AB12CD");
assert.equal(parseInstallReferrer("ref%3DHF-ZZ99KK%26product%3Dmortgage").refCode, "HF-ZZ99KK");
assert.equal(parseInstallReferrer("ref%3DHF-ZZ99KK%26product%3Dmortgage").productType, "mortgage");
assert.equal(parseInstallReferrer("utm_source=google").refCode, null);

const fromLink = refCodeFromUrl("https://www.thehomefront.ai/p/HF-AB12CD?product=real_estate");
assert.equal(fromLink.refCode, "HF-AB12CD");
assert.equal(refCodeFromUrl("https://www.thehomefront.ai/?ref=legacy1").refCode, "LEGACY1");
assert.equal(refCodeFromUrl("not a url").refCode, null);
assert.equal(sanitizeLandingPath("/p/HF-AB12CD?product=real_estate"), "/p/HF-AB12CD?product=real_estate");
assert.equal(sanitizeLandingPath("https://evil.example"), null);
assert.equal(sanitizeLandingPath("//evil.example"), null);

const now = new Date("2026-12-12T00:00:00.000Z");
const chosen = pickDeferredMatch(
  [
    { id: 1, created_at: "2026-12-01T00:00:00.000Z", expires_at: "2026-12-20T00:00:00.000Z", consumed_at: null },
    { id: 2, created_at: "2026-12-10T00:00:00.000Z", expires_at: "2026-12-11T00:00:00.000Z", consumed_at: null },
    { id: 3, created_at: "2026-12-11T00:00:00.000Z", expires_at: "2026-12-18T00:00:00.000Z", consumed_at: "2026-12-11T01:00:00.000Z" },
  ],
  now
);
assert.equal(chosen?.id, 1);

assert.equal(referralFingerprint({ ip: "", userAgent: "ua", salt: "salt" }), null);
assert.equal(referralFingerprint({ ip: "203.0.113.8", userAgent: "ua", salt: "" }), null);
const first = referralFingerprint({ ip: "203.0.113.8, 10.0.0.1", userAgent: "HomeFront", salt: "salt" });
const second = referralFingerprint({ ip: "203.0.113.8", userAgent: "HomeFront", salt: "salt" });
const other = referralFingerprint({ ip: "203.0.113.9", userAgent: "HomeFront", salt: "salt" });
assert.equal(first, second);
assert.notEqual(first, other);
assert.equal(first?.includes("203.0.113.8"), false);

assert.equal(buildContactHash(" (442) 555-0100 ", "Person@Example.com"), buildContactHash("4425550100", "person@example.com"));
assert.equal(buildContactHash("", "person@example.com"), buildContactHash(null, "person@example.com"));
assert.equal(buildContactHash("", ""), null);

const userId = "11111111-1111-4111-8111-111111111111";
assert.equal(isOwnAvatarPath(userId, `${userId}/avatar.jpg`), true);
assert.equal(isOwnAvatarPath(userId, "https://evil.example/a.jpg"), false);
assert.equal(isOwnAvatarPath(userId, "22222222-2222-4222-8222-222222222222/avatar.jpg"), false);

assert.equal(isPartnerOrigin("capacitor://localhost"), true);
assert.equal(isPartnerOrigin("https://localhost"), true);
assert.equal(isPartnerOrigin("https://www.thehomefront.ai"), true);
assert.equal(isPartnerOrigin("https://thehomefront.ai"), true);
assert.equal(isPartnerOrigin("https://evil.example"), false);
assert.equal(isPartnerOrigin(null), false);

console.log("referral model tests passed");
console.log(
  JSON.stringify(
    {
      share: buildPartnerShareUrl("HF-AB12CD"),
      play: buildPlayStoreUrl("HF-AB12CD"),
      deferred: chosen?.id,
    },
    null,
    2
  )
);
