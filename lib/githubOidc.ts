import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

export const GITHUB_OIDC_ISSUER = "https://token.actions.githubusercontent.com";
export const GITHUB_OIDC_AUDIENCE = "https://www.thehomefront.ai";
export const GITHUB_OIDC_JWKS_URL = "https://token.actions.githubusercontent.com/.well-known/jwks";
export const GITHUB_OIDC_REPOSITORY = "tacticalhomesales-collab/homefront";
export const GITHUB_OIDC_REPOSITORY_OWNER = "tacticalhomesales-collab";
export const GITHUB_OIDC_REF = "refs/heads/main";
export const GITHUB_OIDC_WORKFLOW_REF_PREFIX =
	"tacticalhomesales-collab/homefront/.github/workflows/partial-lead-sweep.yml@";

const githubJwks = createRemoteJWKSet(new URL(GITHUB_OIDC_JWKS_URL));

export type GithubOidcClaims = {
	repository?: unknown;
	repository_owner?: unknown;
	ref?: unknown;
	workflow_ref?: unknown;
};

export function githubOidcClaimsValid(claims: GithubOidcClaims | JWTPayload | null | undefined): boolean {
	if (!claims || typeof claims !== "object") return false;
	return (
		claims.repository === GITHUB_OIDC_REPOSITORY &&
		claims.repository_owner === GITHUB_OIDC_REPOSITORY_OWNER &&
		claims.ref === GITHUB_OIDC_REF &&
		typeof claims.workflow_ref === "string" &&
		claims.workflow_ref.startsWith(GITHUB_OIDC_WORKFLOW_REF_PREFIX)
	);
}

export async function verifyGithubOidcToken(
	token: string,
	verify: typeof jwtVerify = jwtVerify,
): Promise<boolean> {
	if (!token.trim()) return false;
	try {
		const { payload } = await verify(token, githubJwks, {
			issuer: GITHUB_OIDC_ISSUER,
			audience: GITHUB_OIDC_AUDIENCE,
		});
		return githubOidcClaimsValid(payload);
	} catch {
		return false;
	}
}

export async function authorizePartialLeadSweep(
	authorizationHeader: string | null,
	cronSecret: string | undefined,
	verifyOidc: (token: string) => Promise<boolean> = verifyGithubOidcToken,
): Promise<boolean> {
	const auth = authorizationHeader || "";
	if (!auth.startsWith("Bearer ")) return false;
	const token = auth.slice("Bearer ".length).trim();
	if (!token) return false;
	const secret = cronSecret?.trim();
	if (secret && token === secret) return true;
	return verifyOidc(token);
}
