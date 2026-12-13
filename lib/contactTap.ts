import type { MouseEvent } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_PHONE } from "@/lib/smsLink";

/** Same tap path as the on-page Text us links, including the Ads label helper. */
export function onTextUsClick(draft: string, event: MouseEvent<HTMLAnchorElement>, phone = SMS_PHONE) {
	event.currentTarget.href = smsHref(draft, detectSmsPlatform(), phone);
	trackContactAction("sms");
}

/** Same tap path as the on-page Call links. */
export function onCallUsClick() {
	trackContactAction("call");
}
