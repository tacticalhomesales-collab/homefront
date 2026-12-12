import { strict as assert } from "node:assert";
import { cleanNeighborhoodLabel, neighborhoodFromSearchParams } from "./neighborhoodLabel";

assert.equal(cleanNeighborhoodLabel("citro fallbrook homes for sale"), "Citro Fallbrook");
assert.equal(cleanNeighborhoodLabel("citro+fallbrook+homes+for+sale"), "Citro Fallbrook");
assert.equal(cleanNeighborhoodLabel("OCEANSIDE HOMES FOR SALE"), "Oceanside");
assert.equal(cleanNeighborhoodLabel("fallbrook ca real estate"), "Fallbrook");
assert.equal(cleanNeighborhoodLabel("homes for sale"), "");
assert.equal(cleanNeighborhoodLabel("real estate"), "");
assert.equal(cleanNeighborhoodLabel("ca"), "");
assert.equal(cleanNeighborhoodLabel("  "), "");
assert.equal(cleanNeighborhoodLabel(null), "");
assert.equal(cleanNeighborhoodLabel("de luz"), "De Luz");
assert.equal(cleanNeighborhoodLabel("o'neill estates"), "O'Neill Estates");

assert.equal(
	neighborhoodFromSearchParams({ utm_term: "citro fallbrook homes for sale", kw: "other" }),
	"Citro Fallbrook",
);
assert.equal(neighborhoodFromSearchParams({ kw: "bonsall ca" }), "Bonsall");
assert.equal(neighborhoodFromSearchParams({ keyword: "homes for sale" }), "");

console.log("neighborhoodLabel tests passed");
