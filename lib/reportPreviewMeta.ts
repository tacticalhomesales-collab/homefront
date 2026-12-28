import type { Metadata } from "next";
import { REPORT_PUBLIC_ORIGIN, splitReportAddress } from "@/lib/reportLinks";

export const REPORT_PREVIEW_FALLBACK_TITLE = "Your Market Analysis";
export const REPORT_PREVIEW_DESCRIPTION = "HomeFront Realty Group · Stemmerman Realty Group";
export const REPORT_PREVIEW_IMAGE_PATH = "/photos/team-four-og-1200x630.jpg";
export const REPORT_PREVIEW_IMAGE_WIDTH = 1200;
export const REPORT_PREVIEW_IMAGE_HEIGHT = 630;
export const REPORT_PREVIEW_IMAGE_ALT = "HomeFront Realty Group team";

export const REPORT_PREVIEW_ROBOTS: Metadata["robots"] = {
	index: false,
	follow: false,
	nocache: true,
	noarchive: true,
	googleBot: {
		index: false,
		follow: false,
		noimageindex: true,
		noarchive: true,
	},
};

const STREET_SUFFIXES: Record<string, string> = {
	st: "Street", ct: "Court", ln: "Lane", dr: "Drive", ave: "Avenue", av: "Avenue", rd: "Road", blvd: "Boulevard",
	pl: "Place", cir: "Circle", ter: "Terrace", pkwy: "Parkway", trl: "Trail", hwy: "Highway",
};

/** Spell out a common abbreviated street suffix at the end of the street line ("4018 Lonnie St" -> "4018 Lonnie Street"). */
export function expandStreetSuffix(street: string): string {
	const words = street.trim().split(/\s+/);
	if (words.length < 2) return street.trim();
	const last = words[words.length - 1];
	const full = STREET_SUFFIXES[last.replace(/\.$/, "").toLowerCase()];
	if (full) words[words.length - 1] = full;
	return words.join(" ");
}

export function reportPreviewTitle(propertyAddress: string | null | undefined): string {
	const street = splitReportAddress(propertyAddress || "").street.trim();
	if (!street) return REPORT_PREVIEW_FALLBACK_TITLE;
	return expandStreetSuffix(street);
}

export function reportPreviewOrigin(host: string | null | undefined, proto: string | null | undefined): string {
	const cleanHost = (host || "").split(",")[0]?.trim() || "";
	if (!cleanHost || cleanHost === "www.thehomefront.ai" || cleanHost === "thehomefront.ai") {
		return REPORT_PUBLIC_ORIGIN;
	}
	const cleanProto = (proto || "https").split(",")[0]?.trim() || "https";
	return `${cleanProto}://${cleanHost}`;
}

export function reportPreviewMetadata(input: {
	token?: string | null;
	propertyAddress?: string | null;
	origin?: string;
}): Metadata {
	const origin = (input.origin || REPORT_PUBLIC_ORIGIN).replace(/\/$/, "");
	const title = reportPreviewTitle(input.propertyAddress);
	const imageUrl = `${origin}${REPORT_PREVIEW_IMAGE_PATH}`;
	const canonicalPath = input.token ? `/report/${input.token}` : undefined;
	const url = canonicalPath ? `${origin}${canonicalPath}` : origin;
	return {
		title,
		description: REPORT_PREVIEW_DESCRIPTION,
		robots: REPORT_PREVIEW_ROBOTS,
		alternates: canonicalPath ? { canonical: canonicalPath } : undefined,
		openGraph: {
			title,
			description: REPORT_PREVIEW_DESCRIPTION,
			url,
			siteName: "HomeFront",
			type: "website",
			images: [
				{
					url: imageUrl,
					width: REPORT_PREVIEW_IMAGE_WIDTH,
					height: REPORT_PREVIEW_IMAGE_HEIGHT,
					alt: REPORT_PREVIEW_IMAGE_ALT,
				},
			],
		},
		twitter: {
			card: "summary_large_image",
			title,
			description: REPORT_PREVIEW_DESCRIPTION,
			images: [imageUrl],
		},
	};
}

export function reportPreviewMetadataLeaksLead(metadata: Metadata, secrets: string[]): boolean {
	const haystack = JSON.stringify(metadata).toLowerCase();
	return secrets.some((secret) => secret && haystack.includes(secret.toLowerCase()));
}
