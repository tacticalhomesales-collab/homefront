"use client";

import IdxEmbed from "./IdxEmbed";

/**
 * Placeholder for the later city-filtered listings strip.
 * The MLS feed is not live yet, so this stays empty and renders nothing.
 * Paste the exact widget <script> body into HOME_LISTINGS_WIDGET_CODE when ready.
 */
export const HOME_LISTINGS_WIDGET_CODE = "";

export default function HomeListingsWidget() {
	if (!HOME_LISTINGS_WIDGET_CODE.trim()) return null;
	return <IdxEmbed code={HOME_LISTINGS_WIDGET_CODE} className="hf-idx-embed mt-4 w-full" />;
}
