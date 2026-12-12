import { strict as assert } from "node:assert";
import { HERO_SAVINGS_BODY, HERO_SAVINGS_FINE, HERO_SAVINGS_TITLE } from "./heroSavings";

assert.equal(HERO_SAVINGS_TITLE, "Veteran & First Responder Savings");
assert.equal(
  HERO_SAVINGS_BODY,
  "Save up to $10,000 at closing, as a credit when you buy or a lower listing fee when you sell."
);
assert.equal(
  HERO_SAVINGS_FINE,
  "Savings equal 1% of the purchase or sale price, up to $10,000 (homes priced up to $1,000,000). Commissions are negotiable and not set by law. Buyer credits are subject to lender guidelines. California only. Ask us for details."
);
const copy = `${HERO_SAVINGS_TITLE} ${HERO_SAVINGS_BODY} ${HERO_SAVINGS_FINE}`;
assert.equal(/\b(APR|interest rate|monthly payment)\b/i.test(copy), false);
assert.equal(copy.includes("$10,000"), true);

console.log("hero savings copy checks passed");
