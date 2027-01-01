import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";

function source(path: string) {
	return readFileSync(new URL(path, import.meta.url), "utf8");
}

const sellerForm = source("../components/site/SellerLeadForm.tsx");
const buyerForm = source("../components/site/BuyerTextLanding.tsx");
const buyingForm = source("../components/site/BuyingLanding.tsx");
const consultForm = source("../app/consultation/ConsultationForm.tsx");
const contactPage = source("../app/contact/page.tsx");
const neighborNews = source("../components/site/NeighborNewsAlertForm.tsx");
const pcsForm = source("../components/site/PcsTextLanding.tsx");
const vaForm = source("../components/site/VaAssumableLead.tsx");
const qualify = source("../components/site/QualifyFinder.tsx");
const showing = source("../components/ShowingRequest.tsx");
const chat = source("../components/ChatPanel.tsx");
const quickLead = source("../components/site/QuickLeadForm.tsx");
const referPage = source("../app/refer/page.tsx");
const bulkRefer = source("../app/refer/BulkReferralForm.tsx");

assert.equal(sellerForm.includes('autoComplete="street-address"'), true);
assert.equal(sellerForm.includes('name="street-address"'), true);
assert.equal(sellerForm.includes('autoComplete="off"\n							maxLength={200}'), false);
assert.equal(sellerForm.includes('autoComplete="email"'), true);
assert.equal(sellerForm.includes('autoComplete="tel"'), true);
assert.equal(sellerForm.includes('autoComplete="given-name"'), true);

assert.equal(buyerForm.includes('name="given-name"'), true);
assert.equal(buyerForm.includes('autoComplete="given-name"'), true);
assert.equal(buyerForm.includes('name="tel"'), true);
assert.equal(buyerForm.includes('autoComplete="tel"'), true);
assert.equal(buyerForm.includes("<form"), true);

assert.equal(buyingForm.includes('name="name"'), true);
assert.equal(buyingForm.includes('autoComplete="name"'), true);
assert.equal(buyingForm.includes('name="tel"'), true);
assert.equal(buyingForm.includes('autoComplete="tel"'), true);

assert.equal(consultForm.includes('autoComplete="name"'), true);
assert.equal(consultForm.includes('inputMode="tel"'), true);
assert.equal(consultForm.includes('autoComplete="street-address"'), true);

assert.equal(contactPage.includes('type="email"'), true);
assert.equal(contactPage.includes('type="tel"'), true);
assert.equal(contactPage.includes("text-base"), true);
assert.equal(contactPage.includes("text-[11px] font-semibold bg-white/10"), false);

assert.equal(neighborNews.includes('name="name"'), true);
assert.equal(neighborNews.includes('autoComplete="address-level2"'), true);
assert.equal(pcsForm.includes('type="tel"'), true);
assert.equal(pcsForm.includes('type="email"'), true);
assert.equal(vaForm.includes('name="email"'), true);
assert.equal(qualify.includes('autoComplete="email"'), true);
assert.equal(showing.includes('autoComplete="given-name"'), true);
assert.equal(showing.includes('autoComplete="street-address"'), true);
assert.equal(quickLead.includes('autoComplete={seller ? "street-address" : "address-level2"}'), true);
assert.equal(chat.includes('autoComplete="off"'), true);
assert.equal(chat.includes("name or phone"), false);
assert.equal(referPage.includes('autoComplete="name"'), false);
assert.equal(referPage.includes('autoComplete="tel"'), false);
assert.equal(referPage.includes('autoComplete="email"'), false);
assert.equal(referPage.includes('autoComplete="address-level2"'), false);
assert.equal(referPage.includes('autoComplete="off"'), true);
assert.equal(referPage.includes('name="name"'), true);
assert.equal(referPage.includes('name="tel"'), true);
assert.equal(referPage.includes("text-base"), true);
assert.equal(bulkRefer.includes('autoComplete="name"'), false);
assert.equal(bulkRefer.includes('autoComplete="tel"'), false);
assert.equal(bulkRefer.includes('autoComplete="off"'), true);
assert.equal(bulkRefer.includes("text-base"), true);

console.log("autofill tests passed");
