import type { SmsOffer } from "@/lib/smsLink";

/** Phones only. Matches the Tailwind `md` breakpoint. */
export const STICKY_CONTACT_MAX_WIDTH = 767;

export function resolveStickyOffer(value: string | null | undefined): SmsOffer {
	if (value === "seller" || value === "buyer" || value === "general") return value;
	return "general";
}

export type TextButtonRect = { top: number; bottom: number };

/**
 * Show the bar when every primary Text us button is outside the viewport.
 * A button still on screen, even partly, keeps the bar hidden. Phones only.
 */
export function stickyContactVisible(input: {
	buttons: TextButtonRect[];
	/** Sections that already contain their own contact actions, such as the founder bio. */
	regions?: TextButtonRect[];
	viewportHeight: number;
	inputFocused: boolean;
	viewportWidth: number;
}): boolean {
	if (input.viewportWidth > STICKY_CONTACT_MAX_WIDTH) return false;
	if (input.inputFocused) return false;
	if (input.viewportHeight <= 0 || input.buttons.length === 0) return false;
	const zones = [...input.buttons, ...(input.regions ?? [])];
	const anyOnScreen = zones.some((zone) => zone.bottom > 0 && zone.top < input.viewportHeight);
	return !anyOnScreen;
}

/** Hide the bar while someone is filling a form, including the consent checkbox. */
export function formControlIsFocused(tagName: string, inputType: string | null): boolean {
	const tag = tagName.toUpperCase();
	if (tag === "TEXTAREA" || tag === "SELECT") return true;
	if (tag !== "INPUT") return false;
	const type = (inputType || "text").toLowerCase();
	return type !== "button" && type !== "submit" && type !== "reset" && type !== "hidden" && type !== "file";
}
