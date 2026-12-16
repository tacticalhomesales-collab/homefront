import { strict as assert } from "node:assert";
import {
	TAWK_BUBBLE_PX,
	TAWK_CLEARANCE_PX,
	TAWK_DELAY_MS,
	TAWK_DESKTOP_Y_OFFSET,
	TAWK_EMBED_SRC,
	TAWK_MOBILE_Y_OFFSET,
	TAWK_X_OFFSET,
	configureTawkApi,
	installTawk,
	isPublicTawkPath,
	scheduleTawkLoad,
	setTawkWidgetDesired,
	tawkCustomStyle,
	tawkYOffset,
	type ScreenRect,
	type TawkApi,
	type TawkHost,
} from "./tawk";

assert.equal(TAWK_EMBED_SRC, "https://embed.tawk.to/6b224aa509ad0043b3f7f0c8/1k9uv75eh");
assert.equal(TAWK_DELAY_MS, 3000);
assert.ok(TAWK_MOBILE_Y_OFFSET >= 112);
assert.ok(TAWK_DESKTOP_Y_OFFSET > 0);
assert.ok(TAWK_MOBILE_Y_OFFSET > TAWK_DESKTOP_Y_OFFSET);

const style = tawkCustomStyle();
assert.equal(style.visibility.desktop.position, "br");
assert.equal(style.visibility.mobile.position, "br");
assert.equal(style.visibility.mobile.yOffset, TAWK_MOBILE_Y_OFFSET);
assert.equal(JSON.stringify(style).includes("email"), false);
assert.equal(JSON.stringify(style).includes("phone"), false);

assert.equal(isPublicTawkPath("/"), true);
assert.equal(isPublicTawkPath("/consultation"), true);
assert.equal(isPublicTawkPath("/privacy-policy"), true);
assert.equal(isPublicTawkPath("/admin"), false);
assert.equal(isPublicTawkPath("/admin/lead-test"), false);
assert.equal(isPublicTawkPath("/partner"), false);
assert.equal(isPublicTawkPath("/partner/signup"), false);
assert.equal(isPublicTawkPath("/partners"), true);

const logged: string[] = [];
const api: TawkApi = {};
configureTawkApi(api, (event) => logged.push(event));
assert.equal("setAttributes" in api, false);
assert.equal("visitor" in api, false);
api.onChatMaximized?.();
api.onChatStarted?.();
assert.deepEqual(logged, ["chat_open", "chat_started"]);

let hidden = 0;
api.hideWidget = () => {
	hidden += 1;
};
setTawkWidgetDesired(false);
api.onLoad?.();
assert.equal(hidden, 1);
setTawkWidgetDesired(true);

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
			assert.equal(typeof host.Tawk_API?.onChatMaximized, "function");
			assert.equal(typeof host.Tawk_API?.onChatStarted, "function");
			assert.equal(host.Tawk_API?.customStyle?.visibility.mobile.position, "br");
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

const chatLog: string[] = [];
installTawk(host, doc, (event) => chatLog.push(event));
assert.equal(appendedSrc, TAWK_EMBED_SRC);
assert.equal(attrs.charset, "UTF-8");
assert.equal(attrs.crossorigin, "*");
assert.equal(attrs["data-hf-tawk"], "1");
assert.equal("setAttributes" in (host.Tawk_API || {}), false);
host.Tawk_API?.onChatMaximized?.();
host.Tawk_API?.onChatStarted?.();
assert.deepEqual(chatLog, ["chat_open", "chat_started"]);
installTawk(host, doc, () => chatLog.push("again"));
assert.equal(chatLog.includes("again"), false);

function band(top: number, bottom: number, left = 16, right = 374): ScreenRect {
	return { top, bottom, left, right };
}

function bubbleClears(viewportWidth: number, viewportHeight: number, obstacles: ScreenRect[], stickyHeight = 0) {
	const yOffset = tawkYOffset({ viewportWidth, viewportHeight, obstacles, stickyHeight });
	const bubble: ScreenRect = {
		left: viewportWidth - TAWK_X_OFFSET - TAWK_BUBBLE_PX,
		right: viewportWidth - TAWK_X_OFFSET,
		bottom: viewportHeight - yOffset,
		top: viewportHeight - yOffset - TAWK_BUBBLE_PX,
	};
	for (const obstacle of obstacles) {
		const hit = obstacle.left < bubble.right && obstacle.right > bubble.left && obstacle.top < bubble.bottom && obstacle.bottom > bubble.top;
		assert.equal(hit, false, `overlap y=${obstacle.top} offset=${yOffset}`);
	}
	assert.ok(yOffset >= (viewportWidth <= 767 ? TAWK_MOBILE_Y_OFFSET : TAWK_DESKTOP_Y_OFFSET));
	assert.ok(yOffset >= stickyHeight + TAWK_CLEARANCE_PX || yOffset >= TAWK_MOBILE_Y_OFFSET);
	return yOffset;
}

const sellerButtons = [band(282, 338), band(376, 428)];
assert.equal(bubbleClears(390, 844, sellerButtons), TAWK_MOBILE_Y_OFFSET);
assert.equal(bubbleClears(375, 667, [band(302, 358, 16, 359), band(396, 448, 16, 359)]), TAWK_MOBILE_Y_OFFSET);

const buyer = [band(444, 480), band(504, 540), band(548, 596), band(600, 632)];
assert.equal(bubbleClears(390, 844, buyer), TAWK_MOBILE_Y_OFFSET);
const buyerShort = bubbleClears(375, 667, buyer.map((item) => ({ ...item, right: 359 })));
assert.ok(buyerShort > TAWK_MOBILE_Y_OFFSET);

const home = [band(395, 443), band(546, 598), band(622, 678), band(716, 768)];
const homeOffset = bubbleClears(390, 844, home);
assert.ok(homeOffset > TAWK_MOBILE_Y_OFFSET);

const sticky = bubbleClears(390, 844, [], 150);
assert.ok(sticky >= 150 + TAWK_CLEARANCE_PX);

console.log("tawk tests passed");
