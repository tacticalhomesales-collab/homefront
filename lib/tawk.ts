export const TAWK_PROPERTY_ID = "6b224aa509ad0043b3f7f0c8";
export const TAWK_WIDGET_ID = "1k9uv75eh";
export const TAWK_EMBED_SRC = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;

/** After window load, idle and the fallback timer both use this bound. */
export const TAWK_DELAY_MS = 3000;

export const TAWK_INTERACTION_EVENTS = ["scroll", "touchstart", "pointerdown"] as const;

/** Small inset from the right edge. */
export const TAWK_X_OFFSET = 16;
/** Desktop, and phones whose page has no sticky Text/Call bar. */
export const TAWK_DESKTOP_Y_OFFSET = 16;
export const TAWK_PLAIN_Y_OFFSET = 16;
/** Gap between the top of the sticky bar and the bottom of the bubble. */
export const TAWK_ABOVE_BAR_PX = 12;
/** Fallback when the bar's CSS height cannot be measured. Matches 4rem. */
export const TAWK_STICKY_FALLBACK_PX = 64;
/** Our launcher height. The page spacer uses this so the last controls can scroll clear. */
export const TAWK_PILL_PX = 44;

export const CHAT_OBSTACLE_SELECTOR = "button, a, input[type='submit'], [data-hf-consent], [data-hf-cta]";

/** Ignore hairline crossings from sub-pixel layout when the sticky bar appears or hides. */
export const PILL_OVERLAP_MIN_PX = 8;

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

export type Box = { top: number; right: number; bottom: number; left: number };

const PRIVATE_PREFIXES = ["/admin", "/partner"];

export type TawkCustomStyle = {
	visibility: {
		desktop: { position: "br"; xOffset: number; yOffset: number };
		mobile: { position: "br"; xOffset: number; yOffset: number };
	};
};

export type TawkApi = {
	customStyle?: TawkCustomStyle;
	onLoad?: () => void;
	onChatMinimized?: () => void;
	onChatMaximized?: () => void;
	onChatEnded?: () => void;
	showWidget?: () => void;
	hideWidget?: () => void;
	maximize?: () => void;
};

export type TawkHost = Window & {
	Tawk_API?: TawkApi;
	Tawk_LoadStart?: Date;
	__hfTawkInstalled?: boolean;
};

let widgetDesired = true;
let tawkReady = false;
let openWhenReady = false;

const chatOpenListeners = new Set<(open: boolean) => void>();
const statusListeners = new Set<(status: "ready" | "error") => void>();

function emitChatOpen(open: boolean) {
	for (const listener of chatOpenListeners) listener(open);
}

function emitStatus(status: "ready" | "error") {
	for (const listener of statusListeners) listener(status);
}

export function subscribeTawkChatOpen(listener: (open: boolean) => void): () => void {
	chatOpenListeners.add(listener);
	return () => chatOpenListeners.delete(listener);
}

export function subscribeTawkStatus(listener: (status: "ready" | "error") => void): () => void {
	statusListeners.add(listener);
	return () => statusListeners.delete(listener);
}

export function tawkCustomStyle(offsets?: { desktopY?: number; mobileY?: number }): TawkCustomStyle {
	return {
		visibility: {
			desktop: { position: "br", xOffset: TAWK_X_OFFSET, yOffset: offsets?.desktopY ?? TAWK_DESKTOP_Y_OFFSET },
			mobile: { position: "br", xOffset: TAWK_X_OFFSET, yOffset: offsets?.mobileY ?? TAWK_PLAIN_Y_OFFSET },
		},
	};
}

/** True only while the phone Text/Call bar is actually showing. A hidden bar stays at 16px. */
export function pageHasStickyContact(doc: Document): boolean {
	return doc.body?.classList?.contains("hf-sticky-contact") === true;
}

/** Height of the phone bar, including the home-indicator inset baked into --hf-sticky-bar. */
export function readStickyBarHeight(doc: Document): number {
	const body = doc.body;
	const view = doc.defaultView;
	if (!body || !view || typeof doc.createElement !== "function") return TAWK_STICKY_FALLBACK_PX;
	const probe = doc.createElement("div");
	probe.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;height:var(--hf-sticky-bar, 4rem);";
	body.appendChild(probe);
	const height = Math.ceil(probe.getBoundingClientRect().height);
	probe.remove();
	return height > 0 ? height : TAWK_STICKY_FALLBACK_PX;
}

/** Fixed mobile gap. Bar height plus 12px when the page has a sticky bar, otherwise 16px. */
export function tawkMobileYOffset(hasStickyBar: boolean, barHeight: number): number {
	if (!hasStickyBar) return TAWK_PLAIN_Y_OFFSET;
	const bar = barHeight > 0 ? barHeight : TAWK_STICKY_FALLBACK_PX;
	return bar + TAWK_ABOVE_BAR_PX;
}

/** Space under the page content so the last controls can scroll above the launcher. */
export function tawkBubbleZone(mobileY: number): number {
	return mobileY + TAWK_PILL_PX;
}

export function rectsIntersect(a: Box, b: Box): boolean {
	return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/** Resting box from CSS bottom/right, ignoring the slide-out transform. */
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

/** Card and button-styled anchors, not header, nav, or footer text links. */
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

/** Marketing and funnel pages. Admin and partner tools stay quiet. */
export function isPublicTawkPath(pathname: string): boolean {
	const raw = pathname.split("?")[0]?.split("#")[0] || "/";
	const path = raw.startsWith("/") ? raw : `/${raw}`;
	return !PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function setTawkWidgetDesired(desired: boolean, win?: TawkHost): void {
	widgetDesired = desired;
	if (desired) return;
	openWhenReady = false;
	try {
		win?.Tawk_API?.hideWidget?.();
	} catch {
		// hideWidget throws if the embed has not finished loading.
	}
}

function hideDefaultBubble(api: TawkApi) {
	try {
		api.hideWidget?.();
	} catch {
		// The default bubble can reject hideWidget before it is ready.
	}
}

/**
 * Position and bubble suppression. Does not set visitor fields, call setAttributes, or record chat events.
 * onLoad always hides Tawk's own launcher. A tap that arrived early opens the window after that hide.
 */
export function configureTawkApi(api: TawkApi, offsets?: { desktopY?: number; mobileY?: number }): void {
	api.customStyle = tawkCustomStyle(offsets);
	api.onLoad = () => {
		tawkReady = true;
		hideDefaultBubble(api);
		emitStatus("ready");
		if (!widgetDesired || !openWhenReady) return;
		openWhenReady = false;
		try {
			api.showWidget?.();
			api.maximize?.();
		} catch {
			// Opening can fail if the embed was torn down.
		}
	};
	api.onChatMinimized = () => {
		hideDefaultBubble(api);
		emitChatOpen(false);
	};
	api.onChatMaximized = () => {
		emitChatOpen(true);
	};
	api.onChatEnded = () => {
		hideDefaultBubble(api);
		emitChatOpen(false);
	};
}

/**
 * Open the chat maximized. The public Tawk API has no argument for skipping the
 * home or Help Center screen; maximize() is the call that opens the widget.
 * Starts the embed immediately when it has not loaded yet.
 */
export function openTawkChat(win: TawkHost, doc: Document): "ready" | "loading" {
	const api = win.Tawk_API;
	if (tawkReady && api) {
		try {
			api.showWidget?.();
			api.maximize?.();
		} catch {
			// Fall through to a fresh load if the embed rejected the call.
		}
		emitChatOpen(true);
		return "ready";
	}
	openWhenReady = true;
	installTawk(win, doc);
	return "loading";
}

/** Create the embed tag. Globals are assigned before src is set and before the tag is inserted. */
export function installTawk(win: TawkHost, doc: Document): void {
	if (win.__hfTawkInstalled) return;
	const api: TawkApi = win.Tawk_API ?? {};
	win.Tawk_API = api;
	const hasBar = pageHasStickyContact(doc);
	const mobileY = tawkMobileYOffset(hasBar, hasBar ? readStickyBarHeight(doc) : 0);
	configureTawkApi(api, { desktopY: TAWK_DESKTOP_Y_OFFSET, mobileY });
	win.Tawk_LoadStart = new Date();
	win.__hfTawkInstalled = true;

	const script = doc.createElement("script");
	script.async = true;
	script.setAttribute("charset", "UTF-8");
	script.setAttribute("crossorigin", "*");
	script.setAttribute("data-hf-tawk", "1");
	script.src = TAWK_EMBED_SRC;
	script.onerror = () => {
		openWhenReady = false;
		tawkReady = false;
		emitStatus("error");
		emitChatOpen(false);
	};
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
