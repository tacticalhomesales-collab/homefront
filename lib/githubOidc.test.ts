import { strict as assert } from "node:assert";
import {
	authorizePartialLeadSweep,
	githubOidcClaimsValid,
	GITHUB_OIDC_WORKFLOW_REF_PREFIX,
	verifyGithubOidcToken,
} from "./githubOidc";

const validClaims = {
	repository: "tacticalhomesales-collab/homefront",
	repository_owner: "tacticalhomesales-collab",
	ref: "refs/heads/main",
	workflow_ref: `${GITHUB_OIDC_WORKFLOW_REF_PREFIX}refs/heads/main`,
};

assert.equal(githubOidcClaimsValid(validClaims), true);
assert.equal(githubOidcClaimsValid({ ...validClaims, repository: "other/homefront" }), false);
assert.equal(githubOidcClaimsValid({ ...validClaims, repository_owner: "other" }), false);
assert.equal(githubOidcClaimsValid({ ...validClaims, ref: "refs/heads/cursor/partial-lead-alerts-ee16" }), false);
assert.equal(githubOidcClaimsValid({ ...validClaims, workflow_ref: "tacticalhomesales-collab/homefront/.github/workflows/other.yml@refs/heads/main" }), false);
assert.equal(githubOidcClaimsValid({ ...validClaims, workflow_ref: undefined }), false);
assert.equal(githubOidcClaimsValid(null), false);

async function runOidcAuthTests() {
	assert.equal(
		await verifyGithubOidcToken("forged.token.value", async () => {
			throw new Error("bad signature");
		}),
		false,
	);
	assert.equal(
		await verifyGithubOidcToken("good.token.value", async () => ({
			payload: validClaims,
			protectedHeader: { alg: "RS256" },
		})),
		true,
	);
	assert.equal(
		await verifyGithubOidcToken("wrong.claims.token", async () => ({
			payload: { ...validClaims, ref: "refs/heads/feature" },
			protectedHeader: { alg: "RS256" },
		})),
		false,
	);

	assert.equal(await authorizePartialLeadSweep("Bearer cron-secret", "cron-secret", async () => false), true);
	assert.equal(await authorizePartialLeadSweep("Bearer oidc-token", "cron-secret", async (token) => token === "oidc-token"), true);
	assert.equal(await authorizePartialLeadSweep("Bearer nope", "cron-secret", async () => false), false);
	assert.equal(await authorizePartialLeadSweep(null, "cron-secret", async () => true), false);
	assert.equal(await authorizePartialLeadSweep("Bearer oidc-token", undefined, async () => true), true);
}

runOidcAuthTests()
	.then(() => {
		console.log("githubOidc tests passed");
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
