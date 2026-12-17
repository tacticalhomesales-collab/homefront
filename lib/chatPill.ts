/** Launcher placement ported from the Ask a question pill. No third-party chat script. */

export const CHAT_PILL_PX = 44;
export const CHAT_PLAIN_Y_OFFSET = 16;
export const CHAT_ABOVE_BAR_PX = 12;
export const CHAT_STICKY_FALLBACK_PX = 64;
export const PILL_OVERLAP_MIN_PX = 8;

export const CHAT_OBSTACLE_SELECTOR = "button, a, input[type='submit'], [data-hf-consent], [data-hf-cta]";

const PRIVATE_PREFIXES = ["/admin", "/partner", "/chat"];

export type Box = { top: number; right: number; bottom: number; left: number };

export type LinkButtonStyle = {
	fontWeight: string;
	display: string;
	borderTopWidth: string;
	backgroundColor: string;
	borderRadius: string;
	paddingTop: string;
	paddingBottom: string;
	height: number;
	inChrome: boolean;
};

export function isPublicChatPath(pathname: string): boolean {
	const raw = pathname.split("?")[0]?.split("#")[0] || "/";
	const path = raw.startsWith("/") ? raw : `/${raw}`;
	return !PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function pageHasStickyContact(doc: Document): boolean {
	return doc.body?.classList?.contains("hf-sticky-contact") === true;
}

export function chatMobileYOffset(hasStickyBar: boolean, barHeight: number): number {
	if (!hasStickyBar) return CHAT_PLAIN_Y_OFFSET;
	const bar = barHeight > 0 ? barHeight : CHAT_STICKY_FALLBACK_PX;
	return bar + CHAT_ABOVE_BAR_PX;
}

export function chatBubbleZone(mobileY: number): number {
	return mobileY + CHAT_PILL_PX;
}

export function restingPillRect(input: {
	viewportWidth: number;
	viewportHeight: number;
	bottom: number;
	right: number;
	width: number;
	height: number;
}): Box {
	return {
		left: input.viewportWidth - input.right - input.width,
		right: input.viewportWidth - input.right,
		top: input.viewportHeight - input.bottom - input.height,
		bottom: input.viewportHeight - input.bottom,
	};
}

export function pillHitsControl(pill: Box, controls: Box[]): boolean {
	return controls.some((control) => {
		const overlapX = Math.min(pill.right, control.right) - Math.max(pill.left, control.left);
		const overlapY = Math.min(pill.bottom, control.bottom) - Math.max(pill.top, control.top);
		return overlapX >= PILL_OVERLAP_MIN_PX && overlapY >= PILL_OVERLAP_MIN_PX;
	});
}

export function isLinkStyledButton(input: LinkButtonStyle): boolean {
	if (input.inChrome) return false;
	const weight = Number.parseInt(input.fontWeight, 10);
	const bold = input.fontWeight === "bold" || (Number.isFinite(weight) && weight >= 600);
	if (!bold) return false;
	const padding = (Number.parseFloat(input.paddingTop) || 0) + (Number.parseFloat(input.paddingBottom) || 0);
	const radius = Number.parseFloat(input.borderRadius) || 0;
	const border = Number.parseFloat(input.borderTopWidth) || 0;
	const background = input.backgroundColor;
	const painted = border >= 1 || radius >= 8 || (background !== "" && background !== "transparent" && background !== "rgba(0, 0, 0, 0)");
	const blockish = input.display === "flex" || input.display === "inline-flex" || input.display === "block" || input.display === "grid";
	return painted && (blockish || padding >= 8 || input.height >= 40);
}
