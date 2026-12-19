import type { MouseEvent } from "react";
import { trackContactAction } from "@/lib/contactTracking";
import { rememberLandingAttribution } from "@/lib/landingAttribution";
import { detectSmsPlatform, smsHref, SMS_PHONE } from "@/lib/smsLink";

function rememberTapAttribution() {
	if (typeof window === "undefined") return;
	rememberLandingAttribution(window.location.href);
}

/** Same tap path as the on-page Text us links, including the Ads label helper. */
export function onTextUsClick(draft: string, event: MouseEvent<HTMLAnchorElement>, phone = SMS_PHONE) {
	event.currentTarget.href = smsHref(draft, detectSmsPlatform(), phone);
	rememberTapAttribution();
	trackContactAction("sms");
}

/** Same tap path as the on-page Call links. */
export function onCallUsClick() {
	rememberTapAttribution();
	trackContactAction("call");
}
