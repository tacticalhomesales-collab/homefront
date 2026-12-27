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
	isBrowserAddressAutofill,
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

const silentKnoll = "4657 Silent Knoll Dr, Fallbrook, CA 92028";
assert.equal(streetSpellingExact("4657 Silent Knoll Drive, Fallbrook CA 92028", silentKnoll), true);
assert.equal(streetSpellingExact("4657 silent knoll dr fallbrook ca", silentKnoll), true);
assert.equal(streetSpellingExact("4657 Silent Knoll Dr., Fallbrook, CA", silentKnoll), true);
assert.equal(streetSpellingExact("4657 Silent Knoll Dr, Fallbrook, CA 92028, USA", silentKnoll), true);
assert.equal(streetSpellingExact("4657 Silent Knoll Dr Apt 2, Fallbrook, CA 92028", "4657 Silent Knoll Drive Unit 2, Fallbrook, CA 92028"), true);
assert.equal(streetSpellingExact("120 Oak Street, Fallbrook, CA 92028", "120 Oak St, Fallbrook, CA 92028"), true);
assert.equal(streetSpellingExact("9 Pine Avenue, Vista, CA", "9 Pine Ave, Vista, CA 92084"), true);
assert.equal(streetSpellingExact("4 Lake Road, Oceanside, CA", "4 Lake Rd, Oceanside, CA"), true);
assert.equal(streetSpellingExact("8 Hill Lane, Temecula, CA", "8 Hill Ln, Temecula, CA"), true);
assert.equal(streetSpellingExact("3 Palm Court, Carlsbad, CA", "3 Palm Ct, Carlsbad, CA"), true);
assert.equal(streetSpellingExact("7 Bay Place, Encinitas, CA", "7 Bay Pl, Encinitas, CA"), true);
assert.equal(streetSpellingExact("2 Coast Circle, Oceanside, CA", "2 Coast Cir, Oceanside, CA"), true);
assert.equal(streetSpellingExact("1 Grand Boulevard, San Diego, CA", "1 Grand Blvd, San Diego, CA"), true);
assert.equal(
	didYouMeanSuggestion("4657 Silent Knoll Drive, Fallbrook, CA 92028, USA", [
		{ address: silentKnoll, radarId: "SILENT1" },
	]),
	null,
);
assert.equal(
	didYouMeanSuggestion("1377 malony st san marcos ca", [
		{ address: "1377 Maloney St, San Marcos, CA 92069", radarId: "P161CE70" },
	])?.address,
	"1377 Maloney St, San Marcos, CA 92069",
);

assert.equal(isBrowserAddressAutofill({ previous: "", next: "4657 Silent Knoll Dr, Fallbrook CA 92028", inputType: "insertReplacementText" }), true);
assert.equal(isBrowserAddressAutofill({ previous: "", next: "4657 Silent Knoll Dr, Fallbrook CA 92028", inputType: "" }), true);
assert.equal(isBrowserAddressAutofill({ previous: "4657", next: "4657 Silent Knoll Dr, Fallbrook CA 92028" }), true);
assert.equal(isBrowserAddressAutofill({ previous: "", next: "4", inputType: "insertText" }), false);
assert.equal(isBrowserAddressAutofill({ previous: "4657 Silent", next: "4657 Silent ", inputType: "insertText" }), false);
assert.equal(isBrowserAddressAutofill({ previous: "", next: "4657 Silent Knoll Dr", animationName: "hf-on-autofill" }), true);

console.log("sellerAddressMatch tests passed");
