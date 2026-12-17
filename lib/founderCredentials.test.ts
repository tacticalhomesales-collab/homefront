import { strict as assert } from "node:assert";
import { FOUNDER_CREDENTIALS } from "./founderCredentials";

assert.deepEqual(FOUNDER_CREDENTIALS, [
	"MBA",
	"Licensed General Contractor (CSLB #1105949)",
	"Mortgage Loan Originator (NMLS #2903501)",
]);
assert.equal(/gunnery|gunny|gysgt/i.test(FOUNDER_CREDENTIALS.join(" ")), false);

console.log("founder credential tests passed");
