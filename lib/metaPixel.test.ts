import { strict as assert } from "node:assert";
import vm from "node:vm";
import { HF_TEST_STORAGE_KEY } from "./contactTracking";
import {
  META_PIXEL_ID_FALLBACK,
  metaPixelNoscriptSrc,
  metaPixelSnippet,
  nextMetaPageView,
  resolveMetaPixelId,
  trackMetaPageView,
} from "./metaPixel";

const pixelId = META_PIXEL_ID_FALLBACK;

assert.equal(resolveMetaPixelId(""), pixelId);
assert.equal(resolveMetaPixelId("not-a-pixel"), pixelId);
assert.equal(resolveMetaPixelId("1188');alert(1)//"), pixelId);
assert.equal(resolveMetaPixelId("12345678"), "12345678");
assert.equal(resolveMetaPixelId(undefined), pixelId);

const snippet = metaPixelSnippet(pixelId);
assert.equal(snippet.includes("https://connect.facebook.net/en_US/fbevents.js"), true);
assert.equal(snippet.includes(`fbq('set', 'autoConfig', false, '${pixelId}')`), true);
assert.equal(snippet.includes(`fbq('init', '${pixelId}');`), true);
assert.equal(snippet.includes(`fbq('init', '${pixelId}',`), false);
assert.equal(snippet.includes("fbq('track', 'PageView');"), true);
assert.equal(snippet.includes("fbq.disablePushState = true;"), true);
assert.equal(snippet.includes(`get(${JSON.stringify(HF_TEST_STORAGE_KEY)})`), true);
assert.equal(snippet.includes(`setItem(${JSON.stringify(HF_TEST_STORAGE_KEY)}, "1")`), true);
for (const forbidden of ["user_data", "external_id", "ud[", "em:", "ph:", "fn:", "ln:", "email", "phone"]) {
  assert.equal(snippet.toLowerCase().includes(forbidden), false, forbidden);
}

const noscript = metaPixelNoscriptSrc(pixelId);
assert.equal(noscript, `https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`);
assert.equal(noscript.includes("ud"), false);

type QueueCall = unknown[];

function runSnippet(search: string, storage: Record<string, string>) {
  const created: { src: string }[] = [];
  const sandbox: Record<string, unknown> = {
    location: { search, pathname: "/" },
    sessionStorage: {
      getItem: (key: string) => (key in storage ? storage[key] : null),
      setItem: (key: string, value: string) => {
        storage[key] = value;
      },
    },
    document: {
      createElement: () => {
        const el = { src: "", async: false };
        created.push(el);
        return el;
      },
      getElementsByTagName: () => [{ parentNode: { insertBefore() {} } }],
    },
  };
  sandbox.window = sandbox;
  sandbox.URLSearchParams = URLSearchParams;
  vm.runInNewContext(snippet, sandbox);
  const fbq = sandbox.fbq as { queue?: ArrayLike<ArrayLike<unknown>>; disablePushState?: boolean } | undefined;
  const queue: QueueCall[] = fbq?.queue ? Array.from(fbq.queue).map((entry) => Array.from(entry)) : [];
  return { created, queue, fbq, storage, sandbox, flagged: sandbox.__hfMetaPixel === 1 };
}

const blocked = runSnippet("?offer=buyer&hf_test=1", {});
assert.equal(blocked.created.length, 0);
assert.equal(blocked.queue.length, 0);
assert.equal(blocked.fbq, undefined);
assert.equal(blocked.storage[HF_TEST_STORAGE_KEY], "1");
assert.equal(blocked.flagged, false);

const remembered = runSnippet("?offer=buyer", { [HF_TEST_STORAGE_KEY]: "1" });
assert.equal(remembered.created.length, 0);
assert.equal(remembered.queue.length, 0);
assert.equal(remembered.fbq, undefined);

assert.equal(snippet.includes('path === "/report"'), true);
assert.equal(snippet.includes('path === "/market-analysis"'), true);
assert.equal(snippet.includes("[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}"), true);

const live = runSnippet("?offer=buyer", {});
assert.equal(live.created.length, 1);
assert.equal(live.created[0].src, "https://connect.facebook.net/en_US/fbevents.js");
assert.equal(live.fbq?.disablePushState, true);
assert.deepEqual(live.queue, [
  ["set", "autoConfig", false, pixelId],
  ["init", pixelId],
  ["track", "PageView"],
]);
assert.equal(live.queue[1].length, 2);
assert.equal(live.flagged, true);

const twice = runSnippet("", {});
vm.runInNewContext(snippet, twice.sandbox);
const rerunQueue = (twice.sandbox.fbq as { queue: ArrayLike<ArrayLike<unknown>> }).queue;
assert.equal(twice.created.length, 1);
assert.equal(Array.from(rerunQueue).length, 3);

const first = nextMetaPageView(null, "/");
assert.equal(first.track, false);
assert.equal(first.previousUrl, "/");
const same = nextMetaPageView(first.previousUrl, "/");
assert.equal(same.track, false);
const next = nextMetaPageView(same.previousUrl, "/consultation?offer=buyer");
assert.equal(next.track, true);
assert.equal(next.previousUrl, "/consultation?offer=buyer");
const repeat = nextMetaPageView(next.previousUrl, "/consultation?offer=buyer");
assert.equal(repeat.track, false);

const calls: unknown[][] = [];
const fbq = (...args: unknown[]) => {
  calls.push(args);
};
trackMetaPageView(fbq);
assert.equal(fbq.allowDuplicatePageViews, true);
assert.deepEqual(calls, [["track", "PageView"]]);

console.log("metaPixel tests passed");
