import { strict as assert } from "node:assert";
import {
	TAWK_ABOVE_BAR_PX,
	TAWK_DELAY_MS,
	TAWK_DESKTOP_Y_OFFSET,
	TAWK_EMBED_SRC,
	TAWK_PILL_PX,
	TAWK_PLAIN_Y_OFFSET,
	TAWK_STICKY_FALLBACK_PX,
	configureTawkApi,
	installTawk,
	isLinkStyledButton,
	isPublicTawkPath,
	openTawkChat,
	pageHasStickyContact,
	pillHitsControl,
	restingPillRect,
	scheduleTawkLoad,
	setTawkWidgetDesired,
	tawkBubbleZone,
	tawkCustomStyle,
	tawkMobileYOffset,
	type TawkApi,
	type TawkHost,
} from "./tawk";

assert.equal(TAWK_EMBED_SRC, "https://embed.tawk.to/6b224aa509ad0043b3f7f0c8/1k9uv75eh");
assert.equal(TAWK_DELAY_MS, 3000);
assert.equal(TAWK_PLAIN_Y_OFFSET, 16);
assert.equal(TAWK_DESKTOP_Y_OFFSET, 16);
assert.equal(TAWK_ABOVE_BAR_PX, 16);
assert.equal(TAWK_STICKY_FALLBACK_PX, 64);

const style = tawkCustomStyle();
assert.equal(style.visibility.desktop.position, "br");
assert.equal(style.visibility.mobile.position, "br");
assert.equal(style.visibility.desktop.yOffset, 16);
assert.equal(style.visibility.mobile.yOffset, 16);
assert.equal(JSON.stringify(style).includes("email"), false);
assert.equal(JSON.stringify(style).includes("phone"), false);

assert.equal(tawkMobileYOffset(false, 98), 16);
assert.equal(tawkMobileYOffset(true, 64), 80);
assert.equal(tawkMobileYOffset(true, 98), 114);
assert.equal(tawkMobileYOffset(true, 0), TAWK_STICKY_FALLBACK_PX + TAWK_ABOVE_BAR_PX);
assert.equal(tawkBubbleZone(76), 76 + TAWK_PILL_PX);
assert.equal(tawkBubbleZone(16), 16 + TAWK_PILL_PX);
assert.equal(pageHasStickyContact({ body: { classList: { contains: (name: string) => name === "hf-sticky-contact" } } } as Document), true);
assert.equal(pageHasStickyContact({ body: { classList: { contains: () => false } } } as Document), false);
assert.equal(pageHasStickyContact({} as Document), false);

const pill = restingPillRect({ viewportWidth: 375, viewportHeight: 667, bottom: 16, right: 16, width: 160, height: 44 });
assert.equal(pill.bottom, 651);
assert.equal(pill.top, 607);
assert.equal(pillHitsControl(pill, [{ top: 548, right: 359, bottom: 596, left: 16 }]), false);
assert.equal(pillHitsControl(pill, [{ top: 600, right: 359, bottom: 632, left: 16 }]), true);
const raised = restingPillRect({ viewportWidth: 390, viewportHeight: 844, bottom: 76, right: 16, width: 160, height: 44 });
assert.equal(pillHitsControl(raised, [{ top: 716, right: 374, bottom: 768, left: 16 }]), true);
assert.equal(pillHitsControl(pill, [{ top: 648, right: 359, bottom: 655, left: 16 }]), false);

const linkButton = {
	fontWeight: "700",
	display: "block",
	borderTopWidth: "1px",
	backgroundColor: "rgba(0, 0, 0, 0)",
	borderRadius: "18px",
	paddingTop: "10px",
	paddingBottom: "10px",
	height: 44,
	inChrome: false,
};
assert.equal(isLinkStyledButton(linkButton), true);
assert.equal(isLinkStyledButton({ ...linkButton, inChrome: true }), false);
assert.equal(isLinkStyledButton({ ...linkButton, fontWeight: "400", borderTopWidth: "0px", borderRadius: "0px", backgroundColor: "rgba(0, 0, 0, 0)", paddingTop: "0px", paddingBottom: "0px", height: 20 }), false);

assert.equal(isPublicTawkPath("/"), true);
assert.equal(isPublicTawkPath("/consultation"), true);
assert.equal(isPublicTawkPath("/privacy-policy"), true);
assert.equal(isPublicTawkPath("/admin"), false);
assert.equal(isPublicTawkPath("/admin/lead-test"), false);
assert.equal(isPublicTawkPath("/partner"), false);
assert.equal(isPublicTawkPath("/partner/signup"), false);
assert.equal(isPublicTawkPath("/partners"), true);

const api: TawkApi = {};
configureTawkApi(api, { desktopY: 16, mobileY: 16 });
assert.equal("setAttributes" in api, false);
assert.equal("visitor" in api, false);
assert.equal("onChatStarted" in api, false);
assert.equal(api.customStyle?.visibility.mobile.yOffset, 16);
assert.equal(api.customStyle?.visibility.desktop.yOffset, 16);

let hidden = 0;
api.hideWidget = () => {
	hidden += 1;
};
api.onChatMinimized?.();
assert.equal(hidden, 1);
api.onChatEnded?.();
assert.equal(hidden, 2);
setTawkWidgetDesired(false);
assert.equal(hidden, 2);

type Listener = () => void;

function fakeWindow(readyState: "loading" | "complete") {
	const listeners = new Map<string, Set<Listener>>();
	const timeouts = new Map<number, { ms: number; cb: () => void }>();
	let nextId = 1;
	let idle: { id: number; timeout: number; cb: () => void } | null = null;
	const win = {
		document: { readyState },
		addEventListener(type: string, listener: Listener) {
			const set = listeners.get(type) ?? new Set<Listener>();
			set.add(listener);
			listeners.set(type, set);
		},
		removeEventListener(type: string, listener: Listener) {
			listeners.get(type)?.delete(listener);
		},
		setTimeout(callback: () => void, ms: number) {
			const id = nextId++;
			timeouts.set(id, { ms, cb: callback });
			return id;
		},
		clearTimeout(id: number) {
			timeouts.delete(id);
		},
		requestIdleCallback(callback: () => void, options?: { timeout: number }) {
			const id = nextId++;
			idle = { id, timeout: options?.timeout ?? 0, cb: callback };
			return id;
		},
		cancelIdleCallback() {
			idle = null;
		},
		fire(type: string) {
			for (const listener of [...(listeners.get(type) ?? [])]) listener();
		},
		idleTimeout() {
			return idle?.timeout ?? null;
		},
		runIdle() {
			const current = idle;
			current?.cb();
		},
		timerDelays() {
			return [...timeouts.values()].map((entry) => entry.ms);
		},
		runTimer() {
			const entry = [...timeouts.values()][0];
			entry?.cb();
		},
	};
	return win;
}

const early = fakeWindow("loading");
let earlyInjects = 0;
scheduleTawkLoad(early as unknown as Window, () => {
	earlyInjects += 1;
});
early.fire("scroll");
early.fire("touchstart");
early.fire("pointerdown");
assert.equal(earlyInjects, 0);
assert.equal(early.idleTimeout(), null);
early.fire("load");
assert.equal(early.idleTimeout(), 3000);
assert.deepEqual(early.timerDelays(), [3000]);
early.fire("pointerdown");
assert.equal(earlyInjects, 1);
early.runIdle();
early.runTimer();
assert.equal(earlyInjects, 1);

const idleWin = fakeWindow("complete");
let idleInjects = 0;
scheduleTawkLoad(idleWin as unknown as Window, () => {
	idleInjects += 1;
});
assert.equal(idleWin.idleTimeout(), 3000);
idleWin.runIdle();
assert.equal(idleInjects, 1);
assert.deepEqual(idleWin.timerDelays(), []);

const noIdle = fakeWindow("complete");
let timedInjects = 0;
const noIdleHost = noIdle as unknown as Window & { requestIdleCallback?: undefined };
delete (noIdleHost as { requestIdleCallback?: unknown }).requestIdleCallback;
scheduleTawkLoad(noIdleHost, () => {
	timedInjects += 1;
});
assert.equal(noIdle.idleTimeout(), null);
assert.deepEqual(noIdle.timerDelays(), [3000]);
noIdle.runTimer();
assert.equal(timedInjects, 1);

const cancelled = fakeWindow("loading");
let cancelledInjects = 0;
const cancel = scheduleTawkLoad(cancelled as unknown as Window, () => {
	cancelledInjects += 1;
});
cancel();
cancelled.fire("load");
cancelled.fire("pointerdown");
cancelled.runTimer();
assert.equal(cancelledInjects, 0);

const attrs: Record<string, string> = {};
let appendedSrc = "";
const host = { document: { readyState: "complete" } } as TawkHost;
const doc = {
	body: {
		appendChild(node: { src: string }) {
			appendedSrc = node.src;
			assert.ok(host.Tawk_LoadStart instanceof Date);
			assert.equal(typeof host.Tawk_API?.onLoad, "function");
			assert.equal(typeof host.Tawk_API?.onChatMinimized, "function");
			assert.equal("onChatStarted" in (host.Tawk_API || {}), false);
			assert.equal(host.Tawk_API?.customStyle?.visibility.mobile.position, "br");
			assert.equal(host.Tawk_API?.customStyle?.visibility.mobile.yOffset, 16);
			assert.equal(host.Tawk_API?.customStyle?.visibility.desktop.yOffset, 16);
		},
	},
	createElement() {
		return {
			async: false,
			src: "",
			setAttribute(name: string, value: string) {
				attrs[name] = value;
			},
		};
	},
} as unknown as Document;

installTawk(host, doc);
assert.equal(appendedSrc, TAWK_EMBED_SRC);
assert.equal(attrs.charset, "UTF-8");
assert.equal(attrs.crossorigin, "*");
assert.equal(attrs["data-hf-tawk"], "1");
assert.equal("setAttributes" in (host.Tawk_API || {}), false);
installTawk(host, doc);
assert.equal(appendedSrc, TAWK_EMBED_SRC);

let openedHidden = 0;
let openedShown = 0;
let openedMax = 0;
host.Tawk_API!.hideWidget = () => {
	openedHidden += 1;
};
host.Tawk_API!.showWidget = () => {
	openedShown += 1;
};
host.Tawk_API!.maximize = () => {
	openedMax += 1;
};
setTawkWidgetDesired(true);
assert.equal(openTawkChat(host, doc), "loading");
host.Tawk_API!.onLoad?.();
assert.equal(openedHidden, 1);
assert.equal(openedShown, 1);
assert.equal(openedMax, 1);
host.Tawk_API!.onChatMinimized?.();
assert.equal(openedHidden, 2);
assert.equal(openTawkChat(host, doc), "ready");
assert.equal(openedShown, 2);
assert.equal(openedMax, 2);

console.log("tawk tests passed");
