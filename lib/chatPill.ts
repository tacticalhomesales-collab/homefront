/** Launcher placement ported from the Ask a question pill. No third-party chat script. */

export const CHAT_PILL_PX = 60;
export const CHAT_PILL_WIDTH = 188;
export const CHAT_CIRCLE = 60;
export const CHAT_PLACE_STEP = 8;
export const CHAT_PLAIN_Y_OFFSET = 16;
export const CHAT_ABOVE_BAR_PX = 12;
export const CHAT_STICKY_FALLBACK_PX = 64;
export const PILL_OVERLAP_MIN_PX = 8;

export const CHAT_OBSTACLE_SELECTOR = "button, a, input[type='submit'], [data-hf-consent], [data-hf-cta], [data-hf-chat-obstacle]";

const PRIVATE_PREFIXES = ["/admin", "/partner", "/chat", "/report", "/r", "/market-analysis"];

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
	if (PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return false;
	return !/^\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path);
}

/** Seller estimate pages. Other consultation offers keep the normal launcher. */
export function isSellerConsultationPage(pathname: string, search: string): boolean {
	const raw = pathname.split("?")[0]?.split("#")[0] || "/";
	const path = raw.startsWith("/") ? raw : `/${raw}`;
	if (path === "/sell") return true;
	if (path !== "/consultation") return false;
	const query = search.startsWith("?") ? search.slice(1) : search;
	return new URLSearchParams(query).get("offer") === "seller";
}

/** Buyer ads page and /buying. Chat on these pages uses the normal launcher. */
export function isBuyerLandingPage(pathname: string, search: string): boolean {
	const raw = pathname.split("?")[0]?.split("#")[0] || "/";
	const path = raw.startsWith("/") ? raw : `/${raw}`;
	if (path === "/buying") return true;
	if (path !== "/consultation") return false;
	const query = search.startsWith("?") ? search.slice(1) : search;
	return new URLSearchParams(query).get("offer") === "buyer";
}

export function isCompactAdLandingPage(pathname: string, search: string): boolean {
	return isSellerConsultationPage(pathname, search);
}

export function boxIntersectsViewport(box: Box, viewportWidth: number, viewportHeight: number): boolean {
	return box.bottom > 0 && box.top < viewportHeight && box.right > 0 && box.left < viewportWidth;
}

/** Phone seller page: hide the launcher while the form card is on screen. */
export function sellerChatHiddenWhileFormVisible(input: {
	sellerPage: boolean;
	viewportWidth: number;
	viewportHeight: number;
	form: Box | null;
}): boolean {
	if (!input.sellerPage || input.viewportWidth >= 768 || !input.form) return false;
	return boxIntersectsViewport(input.form, input.viewportWidth, input.viewportHeight);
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

export type PillPlace = { bottom: number; right: number; circle: boolean };

/**
 * Keep the launcher on screen. Prefer the full labeled pill in the corner, then a
 * higher or further-left spot. Never a hidden position. Circle fallback is optional.
 */
export function placeChatPill(input: {
	viewportWidth: number;
	viewportHeight: number;
	baseBottom: number;
	baseRight: number;
	obstacles: Box[];
	pillWidth?: number;
	pillHeight?: number;
	circle?: number;
	allowCircle?: boolean;
}): PillPlace {
	const height = input.pillHeight ?? CHAT_PILL_PX;
	const pillWidth = input.pillWidth ?? CHAT_PILL_WIDTH;
	const circle = input.circle ?? CHAT_CIRCLE;
	const allowCircle = input.allowCircle !== false;
	const gap = 8;
	const headerReserve = 72;
	const maxBottom = Math.max(input.baseBottom, input.viewportHeight - height - gap - headerReserve);
	const shiftWidth = allowCircle ? circle : pillWidth;
	const maxRight = Math.max(input.baseRight, input.viewportWidth - shiftWidth - gap);
	const cleared = input.obstacles.map((box) => ({
		top: box.top - gap,
		right: box.right + gap,
		bottom: box.bottom + gap,
		left: box.left - gap,
	}));
	const fits = (bottom: number, right: number, width: number) => {
		if (bottom < 0 || right < 0) return false;
		const pill = restingPillRect({
			viewportWidth: input.viewportWidth,
			viewportHeight: input.viewportHeight,
			bottom,
			right,
			width,
			height,
		});
		return !cleared.some((control) => {
			const overlapX = Math.min(pill.right, control.right) - Math.max(pill.left, control.left);
			const overlapY = Math.min(pill.bottom, control.bottom) - Math.max(pill.top, control.top);
			return overlapX > 0 && overlapY > 0;
		});
	};

	if (fits(input.baseBottom, input.baseRight, pillWidth)) {
		return { bottom: input.baseBottom, right: input.baseRight, circle: false };
	}
	if (allowCircle && fits(input.baseBottom, input.baseRight, circle)) {
		return { bottom: input.baseBottom, right: input.baseRight, circle: true };
	}
	for (let bottom = input.baseBottom + CHAT_PLACE_STEP; bottom <= maxBottom; bottom += CHAT_PLACE_STEP) {
		if (fits(bottom, input.baseRight, pillWidth)) return { bottom, right: input.baseRight, circle: false };
		if (allowCircle && fits(bottom, input.baseRight, circle)) return { bottom, right: input.baseRight, circle: true };
	}
	for (let right = input.baseRight + CHAT_PLACE_STEP; right <= maxRight; right += CHAT_PLACE_STEP) {
		if (allowCircle && fits(input.baseBottom, right, circle)) return { bottom: input.baseBottom, right, circle: true };
		if (allowCircle && fits(maxBottom, right, circle)) return { bottom: maxBottom, right, circle: true };
		if (!allowCircle && fits(input.baseBottom, right, pillWidth)) return { bottom: input.baseBottom, right, circle: false };
		if (!allowCircle && fits(maxBottom, right, pillWidth)) return { bottom: maxBottom, right, circle: false };
	}
	const corner = restingPillRect({
		viewportWidth: input.viewportWidth,
		viewportHeight: input.viewportHeight,
		bottom: input.baseBottom,
		right: input.baseRight,
		width: allowCircle ? circle : pillWidth,
		height,
	});
	const blocking = cleared
		.filter((box) => {
			const overlapX = Math.min(corner.right, box.right) - Math.max(corner.left, box.left);
			const overlapY = Math.min(corner.bottom, box.bottom) - Math.max(corner.top, box.top);
			return overlapX > 0 && overlapY > 0;
		})
		.sort((a, b) => a.top - b.top)[0];
	if (blocking) {
		const lifted = Math.min(maxBottom, Math.max(input.baseBottom, input.viewportHeight - blocking.top + gap));
		if (fits(lifted, input.baseRight, pillWidth)) return { bottom: lifted, right: input.baseRight, circle: false };
		if (allowCircle && fits(lifted, input.baseRight, circle)) return { bottom: lifted, right: input.baseRight, circle: true };
	}
	return { bottom: input.baseBottom, right: input.baseRight, circle: allowCircle };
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
