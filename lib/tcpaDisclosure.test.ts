import { strict as assert } from "node:assert";
import { BUYER_SEND_DISCLOSURE, BUYER_SUBMIT_LABEL } from "./buyerLanding";
import { SELLER_CONSENT, SELLER_SUBMIT_LABEL } from "./sellerLanding";
import {
	PRIVACY_POLICY_HREF,
	PRIVACY_POLICY_LABEL,
	TCPA_DISCLOSURE_VERSION,
	tapConsentRecord,
	tcpaClickToAgreeText,
} from "./tcpaDisclosure";

assert.equal(TCPA_DISCLOSURE_VERSION, "tcpa-v2-2026-12-23");
assert.equal(PRIVACY_POLICY_HREF, "/privacy-policy");
assert.equal(PRIVACY_POLICY_LABEL, "Privacy Policy");

const seller = tcpaClickToAgreeText(SELLER_SUBMIT_LABEL);
assert.equal(SELLER_CONSENT, seller);
assert.equal(seller.includes(`By tapping ${SELLER_SUBMIT_LABEL},`), true);
assert.equal(seller.includes("including by automated means"), true);
assert.equal(seller.includes("Consent is not a condition of purchase"), true);
assert.equal(seller.includes("Msg & data rates may apply"), true);
assert.equal(seller.includes("Reply STOP to opt out"), true);
assert.equal(seller.endsWith(PRIVACY_POLICY_LABEL), true);

const buyer = tcpaClickToAgreeText(BUYER_SUBMIT_LABEL);
assert.equal(BUYER_SEND_DISCLOSURE, buyer);
assert.equal(buyer.includes(`By tapping ${BUYER_SUBMIT_LABEL},`), true);
assert.equal(/\bfree\b|no[- ]obligation|local realtor|\bloan\b/i.test(buyer), false);

const recorded = tapConsentRecord("2026-12-23T16:00:00.000Z", seller);
assert.equal(recorded.sms_consent, true);
assert.equal(recorded.consent_text, seller);
assert.equal(recorded.consented_at, "2026-12-23T16:00:00.000Z");
assert.equal(recorded.disclosure_version, TCPA_DISCLOSURE_VERSION);

console.log("tcpaDisclosure tests passed");
