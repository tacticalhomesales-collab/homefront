/** Always shown under Kienan's team-lead card on the homepage and /about. */
export const FOUNDER_CREDENTIALS_PUBLIC = ["MBA", "Licensed General Contractor (CSLB #1105949)"] as const;

/** Hidden in production until the license is active. */
export const FOUNDER_MLO_CREDENTIAL = "Mortgage Loan Originator (NMLS #2903501)";

/** Preview and local builds include the MLO line. Production does not. */
export function founderCredentialLines(vercelEnv: string | undefined = process.env.VERCEL_ENV): string[] {
	if (vercelEnv === "production") return [...FOUNDER_CREDENTIALS_PUBLIC];
	return [...FOUNDER_CREDENTIALS_PUBLIC, FOUNDER_MLO_CREDENTIAL];
}
