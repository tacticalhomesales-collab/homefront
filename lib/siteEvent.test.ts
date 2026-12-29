import { strict as assert } from "node:assert";
import { parseSiteEvent, siteEventFromLocation, utmTermValue } from "./siteEvent";

const row = siteEventFromLocation(
	"page_view",
	"https://www.thehomefront.ai/real-estate/fallbrook?gclid=GCLID-SECRET-99&utm_source=google&utm_medium=cpc&utm_campaign=fallbrook&utm_content=ad&utm_term=citro&name=Ada&phone=4425550100",
	"https://google.example/search?email=a@b.com&q=fallbrook",
);
assert.ok(row);
assert.equal(row?.event_type, "page_view");
assert.equal(row?.path, "/real-estate/fallbrook");
assert.equal(row?.gclid, "GCLID-SECRET-99");
assert.equal(row?.utm_source, "google");
assert.equal(row?.utm_term, "citro");
assert.equal(row?.referrer?.includes("email"), false);
assert.equal(row?.referrer?.includes("a@b.com"), false);
assert.equal(JSON.stringify(row).includes("Ada"), false);
assert.equal(JSON.stringify(row).includes("4425550100"), false);
assert.deepEqual(row?.metadata, {});
assert.deepEqual(Object.keys(row || {}).sort(), [
	"event_type",
	"gclid",
	"metadata",
	"path",
	"referrer",
	"utm_campaign",
	"utm_content",
	"utm_medium",
	"utm_source",
	"utm_term",
].sort());

assert.equal(
	siteEventFromLocation("text_tap", "https://www.thehomefront.ai/real-estate/fallbrook?hf_test=1", null),
	null,
);

const tap = parseSiteEvent({ event_type: "text_tap", path: "/real-estate/oceanside" });
assert.equal(tap.ok && !tap.skipped && tap.row.event_type, "text_tap");

const skipped = parseSiteEvent({ event_type: "form_start", path: "/consultation", hf_test: "1" });
assert.equal(skipped.ok && skipped.skipped, true);

const rejected = parseSiteEvent({ event_type: "purchase", path: "/" });
assert.equal(rejected.ok, false);
if (!rejected.ok) assert.equal(rejected.error, "invalid_event");

const estimateClick = parseSiteEvent({
	event_type: "estimate_clicked",
	path: "/consultation",
	metadata: {
		session_id: "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83",
		offer: "seller",
		name: "Ada",
		phone: "4425550100",
		email: "ada@example.com",
		address: "1377 Maloney St",
		notes: "secret",
		lead_name: "Ada",
		lead_phone: "4425550100",
		lead_email: "ada@example.com",
	},
});
assert.equal(estimateClick.ok && !estimateClick.skipped && estimateClick.row.event_type, "estimate_clicked");
assert.equal(estimateClick.ok && !estimateClick.skipped && estimateClick.row.metadata.session_id, "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83");
assert.equal(estimateClick.ok && !estimateClick.skipped && "name" in estimateClick.row.metadata, false);
assert.equal(estimateClick.ok && !estimateClick.skipped && "phone" in estimateClick.row.metadata, false);
assert.equal(estimateClick.ok && !estimateClick.skipped && "email" in estimateClick.row.metadata, false);
assert.equal(estimateClick.ok && !estimateClick.skipped && "address" in estimateClick.row.metadata, false);
assert.equal(JSON.stringify(estimateClick).includes("Ada"), false);
assert.equal(JSON.stringify(estimateClick).includes("Maloney"), false);

const estimateFail = parseSiteEvent({
	event_type: "estimate_failed",
	path: "/consultation",
	metadata: { session_id: "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83", error: "no_estimate", offer: "seller" },
});
assert.equal(estimateFail.ok && !estimateFail.skipped && estimateFail.row.event_type, "estimate_failed");
assert.equal(estimateFail.ok && !estimateFail.skipped && estimateFail.row.metadata.error, "no_estimate");

const oneTap = parseSiteEvent({
	event_type: "one_tap_suppressed",
	path: "/consultation",
	gclid: "click-id",
	utm_term: "fallbrook real estate",
	metadata: { session_id: "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83", reason: "hf_test", ua_family: "chrome" },
});
assert.equal(oneTap.ok && !oneTap.skipped && oneTap.row.event_type, "one_tap_suppressed");
assert.equal(oneTap.ok && !oneTap.skipped && oneTap.row.metadata.reason, "hf_test");
assert.equal(oneTap.ok && !oneTap.skipped && oneTap.row.metadata.ua_family, "chrome");
assert.equal(oneTap.ok && !oneTap.skipped && oneTap.row.metadata.gclid, "click-id");
assert.equal(oneTap.ok && !oneTap.skipped && oneTap.row.metadata.utm_term, "fallbrook real estate");

const captured = parseSiteEvent({
	event_type: "address_captured",
	path: "/consultation",
	gclid: "gclid-1",
	utm_source: "google",
	utm_term: "oceanside realtor",
	metadata: { session_id: "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83" },
});
assert.equal(captured.ok && !captured.skipped && captured.row.metadata.gclid, "gclid-1");
assert.equal(captured.ok && !captured.skipped && captured.row.metadata.utm_term, "oceanside realtor");

const longPath = parseSiteEvent({ event_type: "page_view", path: `/${"a".repeat(400)}` });
assert.equal(longPath.ok, false);
if (!longPath.ok) assert.equal(longPath.error, "over_length");

const emailPath = parseSiteEvent({ event_type: "page_view", path: "/a@b.com" });
assert.equal(emailPath.ok, false);

const phoneUtm = parseSiteEvent({
	event_type: "call_tap",
	path: "/contact",
	utm_term: "442-436-8161",
	gclid: "click-id",
});
assert.equal(phoneUtm.ok && !phoneUtm.skipped && phoneUtm.row.utm_term, null);
assert.equal(phoneUtm.ok && !phoneUtm.skipped && phoneUtm.row.gclid, "click-id");

const numericClick = siteEventFromLocation(
	"page_view",
	"https://www.thehomefront.ai/consultation?offer=buyer&gclid=1234567890123&utm_source=google",
	null,
);
assert.equal(numericClick?.gclid, "1234567890123");
assert.equal(numericClick?.utm_source, "google");

const iphoneIds = siteEventFromLocation(
	"page_view",
	"https://www.thehomefront.ai/consultation?offer=buyer&gbraid=GBRAID-99&wbraid=WBRAID-99&utm_source=google",
	null,
);
assert.equal(iphoneIds?.gclid, null);
assert.equal(iphoneIds?.metadata.gbraid, "GBRAID-99");
assert.equal(iphoneIds?.metadata.wbraid, "WBRAID-99");
assert.equal("gbraid" in (iphoneIds || {}), false);

const textTap = siteEventFromLocation(
	"text_tap",
	"https://www.thehomefront.ai/consultation?offer=buyer&gclid=GCLID-TAP&gbraid=GBRAID-TAP&wbraid=WBRAID-TAP",
	null,
);
assert.equal(textTap?.gclid, "GCLID-TAP");
assert.equal(textTap?.metadata.gclid, "GCLID-TAP");
assert.equal(textTap?.metadata.gbraid, "GBRAID-TAP");
assert.equal(textTap?.metadata.wbraid, "WBRAID-TAP");

const callTap = parseSiteEvent({
	event_type: "call_tap",
	path: "/consultation",
	gclid: "GCLID-CALL",
	gbraid: "GBRAID-CALL",
	wbraid: "WBRAID-CALL",
	metadata: { offer: "buyer", name: "Ada", phone: "4425550100" },
});
assert.equal(callTap.ok && !callTap.skipped && callTap.row.metadata.gclid, "GCLID-CALL");
assert.equal(callTap.ok && !callTap.skipped && callTap.row.metadata.gbraid, "GBRAID-CALL");
assert.equal(callTap.ok && !callTap.skipped && callTap.row.metadata.wbraid, "WBRAID-CALL");
assert.equal(callTap.ok && !callTap.skipped && "name" in callTap.row.metadata, false);
assert.equal(JSON.stringify(callTap).includes("Ada"), false);
assert.equal(JSON.stringify(callTap).includes("4425550100"), false);

const visit = "8c2f1b4a-6d3e-4f91-9a27-1b6c0d5e7f83";
const funnel = parseSiteEvent({
	event_type: "area_selected",
	path: "/consultation",
	gclid: "click-id",
	utm_source: "google",
	utm_medium: "cpc",
	utm_campaign: "buyer",
	utm_content: "ad",
	utm_term: "homes",
	metadata: {
		session_id: visit,
		offer: "buyer",
		device: "tablet",
		area: "Fallbrook",
		budget: "$500K–$700K",
		name: "Ada Lovelace",
		phone: "4425550100",
		email: "ada@example.com",
		address: "1 Main St",
		notes: "secret",
		lead_phone: "4425550100",
		scroll_depth: 30,
		error: "call 442-436-8161",
	},
});
assert.equal(funnel.ok && !funnel.skipped && funnel.row.event_type, "area_selected");
assert.equal(funnel.ok && !funnel.skipped && funnel.row.metadata.session_id, visit);
assert.equal(funnel.ok && !funnel.skipped && funnel.row.metadata.offer, "buyer");
assert.equal(funnel.ok && !funnel.skipped && funnel.row.metadata.area, "Fallbrook");
assert.equal(funnel.ok && !funnel.skipped && funnel.row.metadata.budget, "$500K–$700K");
assert.equal(funnel.ok && !funnel.skipped && funnel.row.metadata.device, undefined);
assert.equal(funnel.ok && !funnel.skipped && "name" in funnel.row.metadata, false);
assert.equal(JSON.stringify(funnel).includes("Ada"), false);
assert.equal(JSON.stringify(funnel).includes("442"), false);
assert.equal(JSON.stringify(funnel).includes("ada@example.com"), false);

const depths = parseSiteEvent({
	event_type: "scroll_depth",
	path: "/consultation",
	metadata: { scroll_depth: 75, session_id: "not-a-uuid" },
});
assert.equal(depths.ok && !depths.skipped && depths.row.metadata.scroll_depth, 75);
assert.equal(depths.ok && !depths.skipped && depths.row.metadata.session_id, undefined);

const exit = parseSiteEvent({
	event_type: "page_exit",
	path: "/consultation",
	metadata: { time_on_page_seconds: 12.4, offer: "seller", device: "desktop" },
});
assert.equal(exit.ok && !exit.skipped && exit.row.metadata.time_on_page_seconds, 12);
assert.equal(exit.ok && !exit.skipped && exit.row.metadata.offer, "seller");

const budgets = ["Under $500K", "$500K–$700K", "$700K–$900K", "$900K–$1.2M", "$1.2M+"];
for (const budget of budgets) {
	const parsed = parseSiteEvent({
		event_type: "budget_selected",
		path: "/consultation",
		metadata: { budget },
	});
	assert.equal(parsed.ok && !parsed.skipped && parsed.row.metadata.budget, budget);
}

const hidden = parseSiteEvent({
	event_type: "submit_error",
	path: "/consultation",
	hf_test: "1",
	metadata: { error: "save_failed", session_id: visit },
});
assert.equal(hidden.ok && hidden.skipped, true);

const spacedTerm = siteEventFromLocation(
	"page_view",
	"https://www.thehomefront.ai/consultation?offer=buyer&utm_source=google&utm_medium=cpc&utm_term=fallbrook+real+estate",
	null,
);
assert.equal(spacedTerm?.utm_term, "fallbrook real estate");

const blankTerm = parseSiteEvent({ event_type: "page_view", path: "/", utm_term: "   " });
assert.equal(blankTerm.ok && !blankTerm.skipped && blankTerm.row.utm_term, null);

const paddedTerm = parseSiteEvent({
	event_type: "scroll_depth",
	path: "/buying",
	utm_term: "  fallbrook real estate  ",
	metadata: { scroll_depth: 50 },
});
assert.equal(paddedTerm.ok && !paddedTerm.skipped && paddedTerm.row.utm_term, "fallbrook real estate");

const longTerm = "k".repeat(240);
assert.equal(utmTermValue(`  ${longTerm}  `)?.length, 200);
const clipped = parseSiteEvent({ event_type: "page_exit", path: "/sell", utm_term: longTerm, metadata: { time_on_page_seconds: 9 } });
assert.equal(clipped.ok && !clipped.skipped && clipped.row.utm_term, "k".repeat(200));

const videoPlay = parseSiteEvent({
	event_type: "seller_video_play",
	path: "/consultation",
	gclid: "gclid-video",
	utm_source: "google",
	utm_term: "fallbrook realtor",
	metadata: {
		session_id: visit,
		offer: "seller",
		watch_seconds: 3.6,
		video_duration: 30.5,
		muted: true,
		autoplay: true,
		video: "seller",
		name: "Ada",
		phone: "4425550100",
		email: "ada@example.com",
		address: "1 Main St",
		notes: "secret",
		lead_name: "Ada",
		lead_phone: "4425550100",
		lead_email: "ada@example.com",
	},
});
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.event_type, "seller_video_play");
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.session_id, visit);
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.watch_seconds, 4);
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.video_duration, 30.5);
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.muted, true);
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.autoplay, true);
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.video, "seller");
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.gclid, "gclid-video");
assert.equal(videoPlay.ok && !videoPlay.skipped && videoPlay.row.metadata.utm_term, "fallbrook realtor");
assert.equal(videoPlay.ok && !videoPlay.skipped && "name" in videoPlay.row.metadata, false);
assert.equal(videoPlay.ok && !videoPlay.skipped && "phone" in videoPlay.row.metadata, false);
assert.equal(videoPlay.ok && !videoPlay.skipped && "email" in videoPlay.row.metadata, false);
assert.equal(videoPlay.ok && !videoPlay.skipped && "address" in videoPlay.row.metadata, false);
assert.equal(videoPlay.ok && !videoPlay.skipped && "notes" in videoPlay.row.metadata, false);
assert.equal(videoPlay.ok && !videoPlay.skipped && "lead_name" in videoPlay.row.metadata, false);
assert.equal(JSON.stringify(videoPlay).includes("Ada"), false);
assert.equal(JSON.stringify(videoPlay).includes("4425550100"), false);

const videoProgress = parseSiteEvent({
	event_type: "seller_video_progress",
	path: "/consultation",
	hf_test: "1",
	metadata: { session_id: visit, watch_seconds: 11, muted: false, autoplay: false },
});
assert.equal(videoProgress.ok && videoProgress.skipped, true);

const videoTypes = [
	"seller_video_unmute",
	"seller_video_complete",
	"seller_video_autoplay_sound",
	"seller_video_autoplay_muted",
	"seller_video_progress",
] as const;
for (const eventType of videoTypes) {
	const parsed = parseSiteEvent({ event_type: eventType, path: "/consultation", metadata: { watch_seconds: 8 } });
	assert.equal(parsed.ok && !parsed.skipped && parsed.row.event_type, eventType);
}

const abView = parseSiteEvent({
	event_type: "form_start",
	path: "/sell",
	metadata: { form: "hv_ab_view", variant: "request", address: "3782 Fenley Dr", email: "ada@example.com" },
});
assert.equal(abView.ok && !abView.skipped && abView.row.metadata.form, "hv_ab_view");
assert.equal(abView.ok && !abView.skipped && abView.row.metadata.variant, "request");
assert.equal(abView.ok && !abView.skipped && "address" in abView.row.metadata, false);
assert.equal(abView.ok && !abView.skipped && "email" in abView.row.metadata, false);

const abAddress = parseSiteEvent({
	event_type: "address_captured",
	path: "/sell",
	metadata: { form: "hv_ab_address", variant: "instant", address: "3782 Fenley Dr" },
});
assert.equal(abAddress.ok && !abAddress.skipped && abAddress.row.metadata.form, "hv_ab_address");
assert.equal(abAddress.ok && !abAddress.skipped && abAddress.row.metadata.variant, "instant");
assert.equal(abAddress.ok && !abAddress.skipped && "address" in abAddress.row.metadata, false);

const abLead = parseSiteEvent({
	event_type: "submit_success",
	path: "/consultation",
	metadata: { form: "hv_ab_lead", variant: "instant" },
});
assert.equal(abLead.ok && !abLead.skipped && abLead.row.metadata.variant, "instant");

const adminSkip = parseSiteEvent({ event_type: "page_view", path: "/admin/lead-test", utm_term: "fallbrook real estate" });
assert.equal(adminSkip.ok && adminSkip.skipped, true);
const apiSkip = parseSiteEvent({ event_type: "page_view", path: "/api/event" });
assert.equal(apiSkip.ok && apiSkip.skipped, true);

const exitScroll = parseSiteEvent({
	event_type: "page_exit",
	path: "/market-report",
	utm_term: "oceanside realtor",
	metadata: { time_on_page_seconds: 18, scroll_depth: 75, session_id: visit },
});
assert.equal(exitScroll.ok && !exitScroll.skipped && exitScroll.row.utm_term, "oceanside realtor");
assert.equal(exitScroll.ok && !exitScroll.skipped && exitScroll.row.metadata.time_on_page_seconds, 18);
assert.equal(exitScroll.ok && !exitScroll.skipped && exitScroll.row.metadata.scroll_depth, 75);
assert.equal(exitScroll.ok && !exitScroll.skipped && exitScroll.row.metadata.session_id, visit);

console.log("siteEvent tests passed");
