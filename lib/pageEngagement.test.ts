import { strict as assert } from "node:assert";
import {
	claimPageExit,
	isInternalTrackingPath,
	noteScrollDepth,
	pageExitDetails,
	pageViewKey,
	shouldTrackPublicPage,
	startPageView,
	timeOnPageSeconds,
} from "./pageEngagement";

assert.equal(isInternalTrackingPath("/admin"), true);
assert.equal(isInternalTrackingPath("/admin/lead-test"), true);
assert.equal(isInternalTrackingPath("/api"), true);
assert.equal(isInternalTrackingPath("/api/event"), true);
assert.equal(isInternalTrackingPath("/"), false);
assert.equal(isInternalTrackingPath("/consultation"), false);
assert.equal(isInternalTrackingPath("/real-estate/fallbrook"), false);
assert.equal(isInternalTrackingPath("/real-estate/oceanside"), false);
assert.equal(isInternalTrackingPath("/buying"), false);
assert.equal(isInternalTrackingPath("/sell"), false);
assert.equal(isInternalTrackingPath("/blog"), false);
assert.equal(isInternalTrackingPath("/blog/fallbrook-vs-bonsall-real-estate-guide"), false);
assert.equal(isInternalTrackingPath("/market-report"), false);
assert.equal(isInternalTrackingPath("/report/abc"), true);
assert.equal(isInternalTrackingPath("/r/fZUW4x_n"), true);
assert.equal(isInternalTrackingPath("/market-analysis/W66RZMAS"), true);
assert.equal(isInternalTrackingPath("/market-analysis"), true);
assert.equal(isInternalTrackingPath("/415-9th-street-td6uyhwl"), true);
assert.equal(isInternalTrackingPath("/market-report"), false);
assert.equal(shouldTrackPublicPage("/consultation"), true);
assert.equal(shouldTrackPublicPage("/admin"), false);
assert.equal(shouldTrackPublicPage("/api/event"), false);
assert.equal(shouldTrackPublicPage("/report/abc"), false);
assert.equal(shouldTrackPublicPage("/r/fZUW4x_n"), false);
assert.equal(shouldTrackPublicPage("/market-analysis/W66RZMAS"), false);

assert.equal(pageViewKey("/buying", "?utm_term=fallbrook+real+estate"), "/buying|utm_term=fallbrook+real+estate");
assert.equal(pageViewKey("/buying", "utm_source=google"), "/buying|utm_source=google");

assert.equal(timeOnPageSeconds(1000, 1000), 0);
assert.equal(timeOnPageSeconds(1000, 12400), 11);
assert.equal(timeOnPageSeconds(0, 12500), 13);
assert.equal(timeOnPageSeconds(5000, 1000), 0);
assert.equal(timeOnPageSeconds(Number.NaN, 1000), 0);

const first = startPageView("/consultation|offer=buyer", "https://www.thehomefront.ai/consultation?offer=buyer", 0);
assert.deepEqual(noteScrollDepth(first, 0, 700, 800), [25, 50, 75, 100]);
assert.deepEqual(noteScrollDepth(first, 0, 700, 800), []);
assert.equal(first.maxDepth, 100);

const mid = startPageView("/buying|", "https://www.thehomefront.ai/buying", 0);
assert.deepEqual(noteScrollDepth(mid, 0, 2000, 800), []);
assert.deepEqual(noteScrollDepth(mid, 300, 2000, 800), [25]);
assert.deepEqual(noteScrollDepth(mid, 600, 2000, 800), [50]);
assert.deepEqual(noteScrollDepth(mid, 600, 2000, 800), []);
assert.equal(mid.maxDepth, 50);

assert.equal(claimPageExit(mid), true);
assert.equal(claimPageExit(mid), false);
assert.deepEqual(pageExitDetails(mid, 12400), { time_on_page_seconds: 12, scroll_depth: 50 });

const next = startPageView("/sell|", "https://www.thehomefront.ai/sell", 20000);
assert.equal(next.exited, false);
assert.equal(next.maxDepth, 0);
assert.deepEqual(noteScrollDepth(next, 600, 2000, 800), [25, 50]);
assert.equal(claimPageExit(next), true);
assert.equal(claimPageExit(mid), false);

const unread = startPageView("/blog|", "https://www.thehomefront.ai/blog", 0);
assert.equal(claimPageExit(unread), true);
assert.deepEqual(pageExitDetails(unread, 4000), { time_on_page_seconds: 4 });

console.log("pageEngagement tests passed");
