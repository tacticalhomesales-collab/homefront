export const HOME_VALUE_AB_COOKIE = "hf_hv_ab";
export const HOME_VALUE_AB_QUERY = "hf_hv_ab";
export const HOME_VALUE_AB_MAX_AGE = 90 * 24 * 60 * 60;
export const HOME_VALUE_AB_VIEW_FORM = "hv_ab_view";
export const HOME_VALUE_AB_ADDRESS_FORM = "hv_ab_address";
export const HOME_VALUE_AB_LEAD_FORM = "hv_ab_lead";
export const HOME_VALUE_AB_REQUEST_HEADING = "Get your in-depth market analysis";
export const HOME_VALUE_AB_REQUEST_HERO_ONE = "Your In-Depth";
export const HOME_VALUE_AB_REQUEST_HERO_TWO = "Home Analysis";
export const HOME_VALUE_AB_REQUEST_NOTE = "In-depth market analysis nationwide";
export const HOME_VALUE_AB_REQUEST_CONTACT_HELP = "Email or phone — one is required";
export const HOME_VALUE_AB_REQUEST_PHONE_LABEL = "Phone";

export function homeValueAbRequestNote(location: { city: string; state: string } | null): string {
	if (!location) return HOME_VALUE_AB_REQUEST_NOTE;
	return `In-depth analysis for ${location.city}, ${location.state} & nationwide`;
}

export type HomeValueAbVariant = "instant" | "request";

export function isHomeValueAbVariant(value: unknown): value is HomeValueAbVariant {
	return value === "instant" || value === "request";
}

export function homeValueAbOverride(value: unknown): HomeValueAbVariant | null {
	const raw = Array.isArray(value) ? value[0] : value;
	return isHomeValueAbVariant(raw) ? raw : null;
}

export function assignHomeValueAbVariant(random: () => number = Math.random): HomeValueAbVariant {
	return random() < 0.5 ? "instant" : "request";
}

/** Query override wins, then a sticky cookie, then a new 50/50 assignment. */
export function resolveHomeValueAbVariant(input: {
	override?: unknown;
	cookie?: unknown;
	random?: () => number;
}): HomeValueAbVariant {
	return homeValueAbOverride(input.override) || (isHomeValueAbVariant(input.cookie) ? input.cookie : assignHomeValueAbVariant(input.random));
}

export function homeValueAbShowsEstimate(variant: HomeValueAbVariant): boolean {
	return variant === "instant";
}

export function homeValueAbCookieHeader(variant: HomeValueAbVariant, secure: boolean): string {
	const parts = [
		`${HOME_VALUE_AB_COOKIE}=${variant}`,
		"Path=/",
		`Max-Age=${HOME_VALUE_AB_MAX_AGE}`,
		"SameSite=Lax",
	];
	if (secure) parts.push("Secure");
	return parts.join("; ");
}

export function homeValueAbPath(pathname: string): boolean {
	return pathname === "/sell" || pathname === "/consultation";
}
