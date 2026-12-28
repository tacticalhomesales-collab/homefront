import { strict as assert } from "node:assert";
import { matchQualify } from "./match";

const veteran = matchQualify({
	service: "veteran",
	firstTime: "yes",
	area: "fallbrook",
	timeline: "now",
	goal: "buy",
});
assert.equal(veteran.some((card) => card.id === "va-education"), true);
assert.equal(veteran.some((card) => card.id === "veteran-savings"), false);
assert.equal(veteran.some((card) => card.id === "first-time"), true);
assert.equal(veteran.some((card) => card.id === "city"), true);
assert.equal(veteran.some((card) => /calhfa|down payment assistance/i.test(card.title + card.body)), false);

const seller = matchQualify({
	service: "neither",
	firstTime: "no",
	area: "temecula",
	timeline: "exploring",
	goal: "sell",
});
assert.equal(seller.some((card) => card.id === "va-education"), false);
assert.equal(seller.some((card) => card.id === "selling"), true);
assert.equal(seller.find((card) => card.id === "city")?.href, "/real-estate/temecula");

console.log("qualify match tests passed");
