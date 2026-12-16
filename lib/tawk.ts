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
/** Launcher height reserved so the last controls can scroll above the bubble. */
export const TAWK_BUBBLE_PX = 64;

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
			mobile: { position: "br", xOffset: TAWK_X_OFFSET, yOffset: offsets?.mobileY ?? TAWK_PLAIN_Y_OFFSET },
		},
	};
}

/** Pages with a Text/Call sentinel get the sticky bar. Others stay at the plain offset. */
export function pageHasStickyContact(doc: Document): boolean {
	if (typeof doc.querySelector !== "function") return false;
	return doc.querySelector("[data-hf-contact-cta], .hf-sticky-contact-bar") != null;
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
	return mobileY + TAWK_BUBBLE_PX;
}

export function applyTawkContentClearance(doc: Document, mobileY: number): void {
	const root = doc.documentElement;
	if (root && typeof root.style?.setProperty === "function") {
		root.style.setProperty("--hf-tawk-zone", `${tawkBubbleZone(mobileY)}px`);
		root.style.setProperty("--hf-tawk-bubble", `${TAWK_BUBBLE_PX}px`);
	}
	doc.body?.classList?.add("hf-tawk");
}

export function setTawkContentClearance(doc: Document, enabled: boolean): void {
	doc.body?.classList?.toggle("hf-tawk", enabled);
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
 * Position only. Does not set visitor fields, call setAttributes, or record chat events.
 */
export function configureTawkApi(api: TawkApi, offsets?: { desktopY?: number; mobileY?: number }): void {
	api.customStyle = tawkCustomStyle(offsets);
	api.onLoad = () => {
		if (!widgetDesired) api.hideWidget?.();
	};
}

/** Create the embed tag. Globals are assigned before src is set and before the tag is inserted. */
export function installTawk(win: TawkHost, doc: Document): void {
	if (win.__hfTawkInstalled) return;
	const api: TawkApi = win.Tawk_API ?? {};
	win.Tawk_API = api;
	const hasBar = pageHasStickyContact(doc);
	const mobileY = tawkMobileYOffset(hasBar, hasBar ? readStickyBarHeight(doc) : 0);
	configureTawkApi(api, { desktopY: TAWK_DESKTOP_Y_OFFSET, mobileY });
	applyTawkContentClearance(doc, mobileY);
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
