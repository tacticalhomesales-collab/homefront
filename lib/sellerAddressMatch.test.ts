import { strict as assert } from "node:assert";
import {
	closeStreetSpelling,
	didYouMeanSuggestion,
	pickSameHouseCityState,
	sameHouseCityState,
	sellerCityFromAddress,
	sellerHouseNumber,
	sellerStateFromAddress,
	streetSpellingExact,
} from "./sellerAddressMatch";

assert.equal(sellerHouseNumber("1377 malony st san marcos ca"), "1377");
assert.equal(sellerStateFromAddress("1377 malony st san marcos ca"), "CA");
assert.equal(sellerStateFromAddress("1377 Maloney St, San Marcos, California 92069"), "CA");
assert.equal(sellerCityFromAddress("1377 malony st san marcos ca"), "san marcos");
assert.equal(sellerCityFromAddress("1377 Maloney St, San Marcos, CA 92069"), "San Marcos");

assert.equal(sameHouseCityState("1377 malony st san marcos ca", "1377 Maloney St, San Marcos, CA 92069"), true);
assert.equal(sameHouseCityState("1377 malony st san marcos ca", "123 Malony St, Pittsburg, TX 75686"), false);
assert.equal(streetSpellingExact("1377 Maloney St, San Marcos, CA 92069", "1377 Maloney St, San Marcos, CA 92069"), true);
assert.equal(streetSpellingExact("1377 malony st san marcos ca", "1377 Maloney St, San Marcos, CA 92069"), false);
assert.equal(closeStreetSpelling("1377 malony st san marcos ca", "1377 Maloney St, San Marcos, CA 92069"), true);

const picked = pickSameHouseCityState("1377 malony st san marcos ca", [
	{ address: "123 Malony St, Pittsburg, TX 75686", radarId: "PD05605E" },
	{ address: "1377 Maloney St, San Marcos, CA 92069", radarId: "P161CE70" },
]);
assert.equal(picked?.radarId, "P161CE70");

const confirm = didYouMeanSuggestion("1377 malony st san marcos ca", [
	{ address: "1377 Maloney St, San Marcos, CA 92069", radarId: "P161CE70" },
]);
assert.equal(confirm?.address, "1377 Maloney St, San Marcos, CA 92069");
assert.equal(
	didYouMeanSuggestion("1377 Maloney St, San Marcos, CA 92069", [
		{ address: "1377 Maloney St, San Marcos, CA 92069", radarId: "P161CE70" },
	]),
	null,
);

console.log("sellerAddressMatch tests passed");
