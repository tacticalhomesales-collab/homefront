/** Package id from the unpublished HomeFront app (PR #16). */
export const ANDROID_PACKAGE_FALLBACK = "ai.thehomefront.app";

const PACKAGE_ID = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/;

/** Play listing id. "on" or the known package uses the app id. Anything else must be a package id. */
export function resolveAndroidPackage(value: string | undefined): string | null {
	const trimmed = value?.trim();
	if (!trimmed) return null;
	if (trimmed === "on" || trimmed === ANDROID_PACKAGE_FALLBACK) return ANDROID_PACKAGE_FALLBACK;
	return PACKAGE_ID.test(trimmed) ? trimmed : null;
}

export function resolveIosAppStoreId(value: string | undefined): string | null {
	const trimmed = value?.trim();
	if (!trimmed || !/^\d{6,}$/.test(trimmed)) return null;
	return trimmed;
}

export function playStoreUrl(pkg: string): string {
	return `https://play.google.com/store/apps/details?id=${encodeURIComponent(pkg)}&referrer=utm_source%3Dthehomefront.ai`;
}

export function appStoreUrl(id: string): string {
	return `https://apps.apple.com/app/id${id}`;
}

export function isPhoneUserAgent(userAgent: string): boolean {
	return /iPhone|Android.+Mobile/i.test(userAgent);
}

/** iPhone Safari gets Apple's banner. Chrome and Firefox on iOS do not. */
export function isIphoneSafari(userAgent: string): boolean {
	return /iPhone/i.test(userAgent) && /Safari/i.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent);
}
