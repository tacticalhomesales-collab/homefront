import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { isSellerExpiredCampaign, SELLER_EXPIRED_CAMPAIGN } from "./sellerExpired";

assert.equal(SELLER_EXPIRED_CAMPAIGN, "seller_expired");
assert.equal(isSellerExpiredCampaign("seller_expired"), true);
assert.equal(isSellerExpiredCampaign(["seller_expired", "other"]), true);
assert.equal(isSellerExpiredCampaign("fallbrook"), false);
assert.equal(isSellerExpiredCampaign("seller"), false);
assert.equal(isSellerExpiredCampaign(""), false);
assert.equal(isSellerExpiredCampaign(undefined), false);
assert.equal(isSellerExpiredCampaign(["fallbrook"]), false);

const consultPage = readFileSync(new URL("../app/consultation/page.tsx", import.meta.url), "utf8");
const sellPage = readFileSync(new URL("../app/sell/page.tsx", import.meta.url), "utf8");
const sellLanding = readFileSync(new URL("../components/site/SellLanding.tsx", import.meta.url), "utf8");
const sellerPage = readFileSync(new URL("../components/site/SellerTextLanding.tsx", import.meta.url), "utf8");
const sellerForm = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
const buyingPage = readFileSync(new URL("../app/buying/page.tsx", import.meta.url), "utf8");

assert.equal(consultPage.includes("isSellerExpiredCampaign"), true);
assert.equal(consultPage.includes("params.utm_campaign"), true);
assert.equal(consultPage.includes("expiredLayout={isSellerExpiredCampaign(params.utm_campaign)}"), true);
assert.equal(sellPage.includes("isSellerExpiredCampaign"), false);
assert.equal(sellPage.includes("expiredLayout"), false);
assert.equal(sellLanding.includes("expiredLayout"), false);
assert.equal(sellerPage.includes("expiredLayout"), true);
assert.equal(sellerPage.includes("data-hf-seller-expired"), true);
assert.equal(sellerForm.includes("expiredLayout"), true);
assert.equal(sellerForm.includes("<SellerVideo"), true);
assert.equal(sellerForm.indexOf("<SellerVideo") < sellerForm.indexOf("<SampleCmaDemo"), true);
assert.equal(buyingPage.includes("seller_expired"), false);
assert.equal(buyingPage.includes("expiredLayout"), false);

console.log("sellerExpired tests passed");
