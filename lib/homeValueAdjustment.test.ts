import { strict as assert } from "node:assert";
import {
	clearHomeValueLookupCache,
	fetchPropertyRadarLookup,
	homeValueResponse,
	rangeFromAvm,
} from "./homeValue";
import { SELLER_ESTIMATE_NOTE } from "./sellerLanding";

async function run() {
	// Fenley's four core nearby sales. Compare actual sale prices because three
	// of those homes were smaller than the 2,961 sq ft subject.
	const fenleySales = [1550000, 1600000, 1675000, 1725000];
	const medianSale = (fenleySales[1] + fenleySales[2]) / 2;
	const fenley = rangeFromAvm(1611903)!;
	assert.deepEqual(fenley, { low: 1610452, mid: 1660260, high: 1743273 });
	assert.ok(fenley.mid >= medianSale);
	assert.ok(fenley.high > fenley.mid && fenley.mid > fenley.low);
	assert.equal(Math.round((fenley.high - fenley.mid) / fenley.mid * 100), 5);
	assert.equal(Math.round((fenley.mid - fenley.low) / fenley.mid * 100), 3);

	assert.deepEqual(rangeFromAvm(2060976), { low: 2059121, mid: 2122805, high: 2228945 });
	for (const invalid of [Number.NaN, Number.POSITIVE_INFINITY, 0, 9999, 100_000_001]) {
		assert.equal(rangeFromAvm(invalid), null);
	}
	assert.equal(rangeFromAvm(10000)?.mid, 10300);
	assert.equal(rangeFromAvm(100_000_000)?.mid, 103_000_000);

	clearHomeValueLookupCache();
	const calls: string[] = [];
	const lookup = await fetchPropertyRadarLookup(
		"3782 Fenley Dr, Los Alamitos, CA",
		"radar-key",
		async (input) => {
			calls.push(String(input));
			return new Response(JSON.stringify({ results: [{ AVM: 1611903, SqFt: 2961 }] }), { status: 200 });
		},
		"PFENLEY1",
	);
	assert.equal(calls.length, 1);
	assert.deepEqual(lookup.estimate, fenley);

	const cached = await fetchPropertyRadarLookup(
		"3782 Fenley Dr, Los Alamitos, CA",
		"radar-key",
		async () => {
			throw new Error("cached estimate must not make another request");
		},
		"PFENLEY1",
	);
	assert.deepEqual(cached.estimate, fenley);

	const response = homeValueResponse({ address: "3782 Fenley Dr", provider: "propertyradar", estimate: lookup.estimate });
	assert.match(response.note ?? "", /estimate, not an appraisal/i);
	assert.equal(SELLER_ESTIMATE_NOTE, response.note);
	console.log("homeValue adjustment tests passed");
}

run().catch((error: unknown) => {
	console.error(error);
	process.exit(1);
});
