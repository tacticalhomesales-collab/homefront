import { strict as assert } from "node:assert";
import {
	CHAT_ABOVE_BAR_PX,
	CHAT_PILL_PX,
	CHAT_PLAIN_Y_OFFSET,
	CHAT_STICKY_FALLBACK_PX,
	chatBubbleZone,
	chatMobileYOffset,
	isLinkStyledButton,
	isPublicChatPath,
	pillHitsControl,
	restingPillRect,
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
assert.equal(isPublicChatPath("/admin"), false);
assert.equal(isPublicChatPath("/admin/lead-test"), false);
assert.equal(isPublicChatPath("/partner"), false);
assert.equal(isPublicChatPath("/partner/signup"), false);
assert.equal(isPublicChatPath("/chat"), false);
assert.equal(isPublicChatPath("/chat/inbox"), false);
assert.equal(isPublicChatPath("/chat/reply/abc"), false);

console.log("chat pill tests passed");
