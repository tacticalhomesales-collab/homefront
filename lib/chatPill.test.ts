import { strict as assert } from "node:assert";
import {
	CHAT_ABOVE_BAR_PX,
	CHAT_PILL_PX,
	CHAT_PILL_WIDTH,
	CHAT_PLAIN_Y_OFFSET,
	CHAT_STICKY_FALLBACK_PX,
	chatBubbleZone,
	chatMobileYOffset,
	isLinkStyledButton,
	isPublicChatPath,
	isBuyerLandingPage,
	isCompactAdLandingPage,
	isSellerConsultationPage,
	pillHitsControl,
	placeChatPill,
	restingPillRect,
	sellerChatHiddenWhileFormVisible,
} from "./chatPill";

assert.equal(CHAT_PLAIN_Y_OFFSET, 16);
assert.equal(CHAT_ABOVE_BAR_PX, 12);
assert.equal(CHAT_STICKY_FALLBACK_PX, 64);
assert.equal(chatMobileYOffset(false, 98), 16);
assert.equal(chatMobileYOffset(true, 64), 76);
assert.equal(chatMobileYOffset(true, 98), 110);
assert.equal(chatMobileYOffset(true, 0), CHAT_STICKY_FALLBACK_PX + CHAT_ABOVE_BAR_PX);
assert.equal(chatBubbleZone(76), 76 + CHAT_PILL_PX);
assert.equal(chatBubbleZone(16), 16 + CHAT_PILL_PX);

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
assert.equal(
	isLinkStyledButton({
		...linkButton,
		fontWeight: "400",
		borderTopWidth: "0px",
		borderRadius: "0px",
		backgroundColor: "rgba(0, 0, 0, 0)",
		paddingTop: "0px",
		paddingBottom: "0px",
		height: 20,
	}),
	false,
);

assert.equal(isPublicChatPath("/"), true);
assert.equal(isPublicChatPath("/consultation"), true);
assert.equal(isPublicChatPath("/consultation?offer=buyer"), true);
assert.equal(isPublicChatPath("/contact/realtor"), true);
assert.equal(isPublicChatPath("/real-estate/fallbrook"), true);
assert.equal(isPublicChatPath("/real-estate/oceanside"), true);
assert.equal(isPublicChatPath("/sell"), true);
assert.equal(isPublicChatPath("/buying"), true);
assert.equal(isPublicChatPath("/military-va"), true);
assert.equal(isPublicChatPath("/about"), true);
assert.equal(isPublicChatPath("/admin"), false);
assert.equal(isPublicChatPath("/admin/lead-test"), false);
assert.equal(isPublicChatPath("/partner"), false);
assert.equal(isPublicChatPath("/partner/signup"), false);
assert.equal(isPublicChatPath("/chat"), false);
assert.equal(isPublicChatPath("/chat/inbox"), false);
assert.equal(isPublicChatPath("/chat/reply/abc"), false);
assert.equal(isPublicChatPath("/report/abc"), false);
assert.equal(isPublicChatPath("/r/fZUW4x_n"), false);
assert.equal(isPublicChatPath("/market-analysis/W66RZMAS"), false);
assert.equal(isPublicChatPath("/market-analysis"), false);
assert.equal(isPublicChatPath("/415-9th-street-td6uyhwl"), false);
assert.equal(isPublicChatPath("/market-report"), true);
assert.equal(isPublicChatPath("/reviews"), true);

assert.equal(isSellerConsultationPage("/consultation", "?offer=seller"), true);
assert.equal(isSellerConsultationPage("/consultation", "offer=seller&hf_test=1"), true);
assert.equal(isSellerConsultationPage("/consultation", "?offer=buyer"), false);
assert.equal(isSellerConsultationPage("/consultation", ""), false);
assert.equal(isSellerConsultationPage("/sell", ""), true);
assert.equal(isSellerConsultationPage("/sell", "?hf_test=1"), true);
assert.equal(isSellerConsultationPage("/sell", "?offer=seller"), true);
assert.equal(isBuyerLandingPage("/consultation", "?offer=buyer"), true);
assert.equal(isBuyerLandingPage("/consultation", "offer=buyer&hf_test=1"), true);
assert.equal(isBuyerLandingPage("/buying", "?hf_test=1"), true);
assert.equal(isBuyerLandingPage("/consultation", "?offer=seller"), false);
assert.equal(isCompactAdLandingPage("/consultation", "?offer=buyer"), false);
assert.equal(isCompactAdLandingPage("/buying", ""), false);
assert.equal(isCompactAdLandingPage("/sell", ""), true);
assert.equal(
	sellerChatHiddenWhileFormVisible({
		sellerPage: true,
		viewportWidth: 390,
		viewportHeight: 844,
		form: { top: 120, right: 374, bottom: 900, left: 16 },
	}),
	true,
);
assert.equal(
	sellerChatHiddenWhileFormVisible({
		sellerPage: true,
		viewportWidth: 390,
		viewportHeight: 844,
		form: { top: -400, right: 374, bottom: -8, left: 16 },
	}),
	false,
);
assert.equal(
	sellerChatHiddenWhileFormVisible({
		sellerPage: true,
		viewportWidth: 1440,
		viewportHeight: 900,
		form: { top: 80, right: 900, bottom: 700, left: 400 },
	}),
	false,
);
assert.equal(
	sellerChatHiddenWhileFormVisible({
		sellerPage: false,
		viewportWidth: 390,
		viewportHeight: 844,
		form: { top: 120, right: 374, bottom: 900, left: 16 },
	}),
	false,
);

const openCorner = placeChatPill({
	viewportWidth: 384,
	viewportHeight: 700,
	baseBottom: 16,
	baseRight: 16,
	obstacles: [],
});
assert.equal(openCorner.circle, false);
assert.equal(openCorner.bottom, 16);
assert.equal(openCorner.right, 16);

const wideButton = { top: 620, right: 368, bottom: 684, left: 16 };
const labeledPastCard = placeChatPill({
	viewportWidth: 384,
	viewportHeight: 700,
	baseBottom: 16,
	baseRight: 16,
	obstacles: [{ top: 630, right: 300, bottom: 674, left: 180 }],
	allowCircle: false,
});
assert.equal(labeledPastCard.circle, false);
const labeledPastCardBox = restingPillRect({
	viewportWidth: 384,
	viewportHeight: 700,
	bottom: labeledPastCard.bottom,
	right: labeledPastCard.right,
	width: CHAT_PILL_WIDTH,
	height: CHAT_PILL_PX,
});
assert.equal(pillHitsControl(labeledPastCardBox, [{ top: 630, right: 300, bottom: 674, left: 180 }]), false);

const shrunk = placeChatPill({
	viewportWidth: 384,
	viewportHeight: 700,
	baseBottom: 16,
	baseRight: 16,
	obstacles: [{ top: 630, right: 300, bottom: 674, left: 180 }],
});
assert.equal(shrunk.circle, true);
assert.equal(shrunk.bottom, 16);
assert.equal(shrunk.right, 16);

const lifted = placeChatPill({
	viewportWidth: 384,
	viewportHeight: 700,
	baseBottom: 16,
	baseRight: 16,
	obstacles: [wideButton],
});
assert.equal(lifted.bottom > 16, true);
const liftedBox = restingPillRect({
	viewportWidth: 384,
	viewportHeight: 700,
	bottom: lifted.bottom,
	right: lifted.right,
	width: lifted.circle ? CHAT_PILL_PX : CHAT_PILL_WIDTH,
	height: CHAT_PILL_PX,
});
assert.equal(pillHitsControl(liftedBox, [wideButton]), false);
assert.equal(liftedBox.top >= 72, true);
assert.equal(liftedBox.bottom <= 700, true);

const headerSafe = placeChatPill({
	viewportWidth: 375,
	viewportHeight: 667,
	baseBottom: 16,
	baseRight: 16,
	obstacles: [{ top: 80, right: 359, bottom: 650, left: 16 }],
});
const headerSafeBox = restingPillRect({
	viewportWidth: 375,
	viewportHeight: 667,
	bottom: headerSafe.bottom,
	right: headerSafe.right,
	width: headerSafe.circle ? CHAT_PILL_PX : CHAT_PILL_WIDTH,
	height: CHAT_PILL_PX,
});
assert.equal(headerSafeBox.top >= 72, true);

const photoLift = placeChatPill({
	viewportWidth: 390,
	viewportHeight: 844,
	baseBottom: 76,
	baseRight: 16,
	obstacles: [{ top: 506, right: 374, bottom: 844, left: 16 }],
	allowCircle: false,
});
assert.equal(photoLift.circle, false);
const photoLiftBox = restingPillRect({
	viewportWidth: 390,
	viewportHeight: 844,
	bottom: photoLift.bottom,
	right: photoLift.right,
	width: CHAT_PILL_WIDTH,
	height: CHAT_PILL_PX,
});
assert.equal(photoLiftBox.bottom <= 506, true);

const desktopKeepsLabel = placeChatPill({
	viewportWidth: 1440,
	viewportHeight: 900,
	baseBottom: 16,
	baseRight: 16,
	obstacles: [{ top: 820, right: 1300, bottom: 884, left: 1180 }],
	allowCircle: false,
});
assert.equal(desktopKeepsLabel.circle, false);
const desktopKeepsLabelBox = restingPillRect({
	viewportWidth: 1440,
	viewportHeight: 900,
	bottom: desktopKeepsLabel.bottom,
	right: desktopKeepsLabel.right,
	width: CHAT_PILL_WIDTH,
	height: CHAT_PILL_PX,
});
assert.equal(pillHitsControl(desktopKeepsLabelBox, [{ top: 820, right: 1300, bottom: 884, left: 1180 }]), false);

console.log("chat pill tests passed");
