export const TAWK_PROPERTY_ID = "6b224aa509ad0043b3f7f0c8";
export const TAWK_WIDGET_ID = "1k9uv75eh";
export const TAWK_EMBED_SRC = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;

/** After window load, idle and the fallback timer both use this bound. */
export const TAWK_DELAY_MS = 3000;

export const TAWK_INTERACTION_EVENTS = ["scroll", "touchstart", "pointerdown"] as const;

/**
 * Gap from the bottom edge to the bottom of the bubble.
 * The phone Text/Call bar is 4rem plus the home-indicator inset (about 64–112px).
 * 136px leaves that bar, and the Call button on its right, fully below the bubble.
 */
export const TAWK_MOBILE_Y_OFFSET = 136;
export const TAWK_DESKTOP_Y_OFFSET = 24;
export const TAWK_X_OFFSET = 16;
/** Launcher size used to keep the bubble off protected controls. The real iframe is about this tall. */
export const TAWK_BUBBLE_PX = 64;
export const TAWK_CLEARANCE_PX = 12;

const PRIVATE_PREFIXES = ["/admin", "/partner"];

export type TawkChatEvent = "chat_open" | "chat_started";

export type TawkCustomStyle = {
	visibility: {
		desktop: { position: "br"; xOffset: number; yOffset: number };
		mobile: { position: "br"; xOffset: number; yOffset: number };
	};
};

export type ScreenRect = { top: number; right: number; bottom: number; left: number };

const CONSENT_TEXT = /by tapping send|agree to receive|i agree to/i;

export type TawkApi = {
	customStyle?: TawkCustomStyle;
	onLoad?: () => void;
	onChatMaximized?: () => void;
	onChatStarted?: () => void;
	showWidget?: () => void;
	hideWidget?: () => void;
};

export type TawkHost = Window & {
	Tawk_API?: TawkApi;
	Tawk_LoadStart?: Date;
	__hfTawkInstalled?: boolean;
};

let widgetDesired = true;

export function tawkCustomStyle(offsets?: { desktopY?: number; mobileY?: number }): TawkCustomStyle {
	return {
		visibility: {
			desktop: { position: "br", xOffset: TAWK_X_OFFSET, yOffset: offsets?.desktopY ?? TAWK_DESKTOP_Y_OFFSET },
			mobile: { position: "br", xOffset: TAWK_X_OFFSET, yOffset: offsets?.mobileY ?? TAWK_MOBILE_Y_OFFSET },
		},
	};
}

function intersects(a: ScreenRect, b: ScreenRect): boolean {
	return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/**
 * Bottom gap for the bubble. Mobile never sits lower than the sticky Text/Call bar.
 * If that spot still covers a protected control, the bubble moves up until it clears it.
 */
export function tawkYOffset(input: {
	viewportWidth: number;
	viewportHeight: number;
	obstacles: ScreenRect[];
	stickyHeight?: number;
}): number {
	const mobile = input.viewportWidth <= 767;
	const floor = mobile ? TAWK_MOBILE_Y_OFFSET : TAWK_DESKTOP_Y_OFFSET;
	const minimum = Math.max(floor, (input.stickyHeight ?? 0) + TAWK_CLEARANCE_PX);
	const maxOffset = Math.max(minimum, input.viewportHeight - TAWK_BUBBLE_PX - 8);
	let yOffset = Math.min(minimum, maxOffset);
	for (let pass = 0; pass < 8; pass++) {
		const bubble: ScreenRect = {
			left: input.viewportWidth - TAWK_X_OFFSET - TAWK_BUBBLE_PX,
			right: input.viewportWidth - TAWK_X_OFFSET,
			bottom: input.viewportHeight - yOffset,
			top: input.viewportHeight - yOffset - TAWK_BUBBLE_PX,
		};
		let raised = yOffset;
		for (const obstacle of input.obstacles) {
			if (!intersects(bubble, obstacle)) continue;
			const needed = Math.ceil(input.viewportHeight - obstacle.top + TAWK_CLEARANCE_PX);
			if (needed > raised) raised = needed;
		}
		if (raised === yOffset) return Math.ceil(yOffset);
		yOffset = Math.min(raised, maxOffset);
	}
	return Math.ceil(yOffset);
}

export function tawkOffsetsForViewport(input: {
	viewportWidth: number;
	viewportHeight: number;
	obstacles: ScreenRect[];
	stickyHeight?: number;
}): { desktopY: number; mobileY: number } {
	const yOffset = tawkYOffset(input);
	if (input.viewportWidth <= 767) return { desktopY: TAWK_DESKTOP_Y_OFFSET, mobileY: yOffset };
	return { desktopY: yOffset, mobileY: TAWK_MOBILE_Y_OFFSET };
}

/** Text, Call, submit buttons, typed fields, consent lines, and a visible sticky bar. */
export function collectTawkObstacles(doc: Document): ScreenRect[] {
	if (typeof doc.querySelectorAll !== "function") return [];
	const selectors = [
		"[data-hf-text-us]",
		"a[href^='tel:']",
		"form button:not([type='button'])",
		"form input:not([type='hidden']):not([type='checkbox']):not([type='radio'])",
		"form textarea",
		".hf-sticky-contact-bar",
	];
	const rects: ScreenRect[] = [];
	const seen = new Set<Element>();
	const view = doc.defaultView;
	for (const el of doc.querySelectorAll(selectors.join(", "))) {
		const rect = obstacleRect(el, view);
		if (!rect) continue;
		seen.add(el);
		rects.push(rect);
	}
	for (const el of doc.querySelectorAll("p, label")) {
		if (seen.has(el)) continue;
		if (!(el instanceof HTMLElement) || !CONSENT_TEXT.test(el.innerText || "")) continue;
		const rect = obstacleRect(el, view);
		if (rect) rects.push(rect);
	}
	return rects;
}

function obstacleRect(el: Element, view: Window | null): ScreenRect | null {
	if (!(el instanceof HTMLElement)) return null;
	if (el.hidden) return null;
	const style = view?.getComputedStyle(el);
	if (style && (style.display === "none" || style.visibility === "hidden")) return null;
	const rect = el.getBoundingClientRect();
	if (rect.width < 2 || rect.height < 2) return null;
	return { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left };
}

/** Marketing and funnel pages. Admin and partner tools stay quiet. */
export function isPublicTawkPath(pathname: string): boolean {
	const raw = pathname.split("?")[0]?.split("#")[0] || "/";
	const path = raw.startsWith("/") ? raw : `/${raw}`;
	return !PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function setTawkWidgetDesired(desired: boolean, win?: TawkHost): void {
	widgetDesired = desired;
	const api = win?.Tawk_API;
	if (!api) return;
	try {
		if (desired) api.showWidget?.();
		else api.hideWidget?.();
	} catch {
		// showWidget and hideWidget throw if the embed has not finished loading.
	}
}

/**
 * Styles and chat callbacks only. Does not set visitor fields or call setAttributes.
 * log receives the event name and nothing else.
 */
export function configureTawkApi(
	api: TawkApi,
	log: (event: TawkChatEvent) => void,
	offsets?: { desktopY?: number; mobileY?: number },
): void {
	api.customStyle = tawkCustomStyle(offsets);
	api.onChatMaximized = () => log("chat_open");
	api.onChatStarted = () => log("chat_started");
	api.onLoad = () => {
		if (!widgetDesired) api.hideWidget?.();
	};
}

/** Create the embed tag. Globals are assigned before src is set and before the tag is inserted. */
export function installTawk(win: TawkHost, doc: Document, log: (event: TawkChatEvent) => void): void {
	if (win.__hfTawkInstalled) return;
	const api: TawkApi = win.Tawk_API ?? {};
	win.Tawk_API = api;
	const offsets = tawkOffsetsForViewport({
		viewportWidth: win.innerWidth || 0,
		viewportHeight: win.innerHeight || 0,
		obstacles: collectTawkObstacles(doc),
	});
	configureTawkApi(api, log, offsets);
	win.Tawk_LoadStart = new Date();
	win.__hfTawkInstalled = true;

	const script = doc.createElement("script");
	script.async = true;
	script.setAttribute("charset", "UTF-8");
	script.setAttribute("crossorigin", "*");
	script.setAttribute("data-hf-tawk", "1");
	script.src = TAWK_EMBED_SRC;
	(doc.body ?? doc.head ?? doc.documentElement).appendChild(script);
}

/**
 * Wait for the window load event, then inject on the first of:
 * requestIdleCallback (timeout 3s), a 3s timer, or the first scroll / touch / pointer.
 * Gestures that happen before load do not count.
 */
export function scheduleTawkLoad(win: Window, inject: () => void): () => void {
	let done = false;
	let armed = false;
	let idleId = 0;
	let timerId = 0;
	let timerOn = false;

	const disarm = () => {
		win.removeEventListener("load", arm);
		for (const name of TAWK_INTERACTION_EVENTS) {
			win.removeEventListener(name, onInteraction, true);
		}
		if (idleId) win.cancelIdleCallback?.(idleId);
		if (timerOn) win.clearTimeout(timerId);
		idleId = 0;
		timerOn = false;
	};

	const finish = () => {
		if (done) return;
		done = true;
		disarm();
		inject();
	};

	const onInteraction = () => finish();

	const arm = () => {
		if (done || armed) return;
		armed = true;
		win.removeEventListener("load", arm);
		if (typeof win.requestIdleCallback === "function") {
			idleId = win.requestIdleCallback(() => finish(), { timeout: TAWK_DELAY_MS });
		}
		timerId = win.setTimeout(() => finish(), TAWK_DELAY_MS);
		timerOn = true;
		for (const name of TAWK_INTERACTION_EVENTS) {
			win.addEventListener(name, onInteraction, { capture: true, passive: true });
		}
	};

	if (win.document.readyState === "complete") arm();
	else win.addEventListener("load", arm);

	return () => {
		done = true;
		disarm();
	};
}
