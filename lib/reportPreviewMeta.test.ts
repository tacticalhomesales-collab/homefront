import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
	REPORT_PREVIEW_DESCRIPTION,
	REPORT_PREVIEW_IMAGE_ALT,
	reportPreviewMetadata,
	reportPreviewMetadataLeaksLead,
	reportPreviewOrigin,
	reportPreviewTitle,
} from "./reportPreviewMeta";

assert.equal(reportPreviewTitle("1836 Via Entrada, Fallbrook, CA 92028"), "1836 Via Entrada");
assert.equal(reportPreviewTitle("1234 Sample Ridge Way, Fallbrook, CA (TEST)"), "1234 Sample Ridge Way");
assert.equal(reportPreviewTitle("28416 Desert Varnish Way, Temecula, CA 92592"), "28416 Desert Varnish Way");
assert.equal(reportPreviewTitle("4018 Lonnie St, Riverside, CA 92503"), "4018 Lonnie Street");
assert.equal(reportPreviewTitle("12 Oak Ct., Fallbrook, CA"), "12 Oak Court");
assert.equal(reportPreviewTitle("55 Main Ave, Vista, CA"), "55 Main Avenue");
assert.equal(reportPreviewTitle(""), "Your Market Analysis");
assert.equal(reportPreviewTitle(null), "Your Market Analysis");
assert.equal(reportPreviewOrigin("www.thehomefront.ai", "https"), "https://www.thehomefront.ai");
assert.equal(reportPreviewOrigin("homefront-git-preview.vercel.app", "https"), "https://homefront-git-preview.vercel.app");

const token = "fZUW4x_nxHxRFk642ih3-XsCRg5yZYRm-Db_EKiyHrU";
const meta = reportPreviewMetadata({
	token,
	propertyAddress: "1234 Sample Ridge Way, Fallbrook, CA (TEST)",
	origin: "https://www.thehomefront.ai",
});
assert.equal(meta.title, "1234 Sample Ridge Way");
assert.equal(meta.description, REPORT_PREVIEW_DESCRIPTION);
assert.equal(meta.openGraph?.title, "1234 Sample Ridge Way");
assert.equal(meta.openGraph?.description, REPORT_PREVIEW_DESCRIPTION);
assert.equal(meta.openGraph?.url, `https://www.thehomefront.ai/report/${token}`);
assert.equal(meta.twitter && "card" in meta.twitter ? meta.twitter.card : null, "summary_large_image");
assert.equal(meta.twitter?.title, meta.openGraph?.title);
assert.equal(meta.twitter?.description, REPORT_PREVIEW_DESCRIPTION);
const images = meta.openGraph?.images;
const image = Array.isArray(images) ? images[0] : images;
assert.equal(typeof image === "object" && image && "url" in image ? image.url : image, "https://www.thehomefront.ai/photos/team-four-og-1200x630.jpg");
assert.equal(typeof image === "object" && image && "width" in image ? image.width : null, 1200);
assert.equal(typeof image === "object" && image && "height" in image ? image.height : null, 630);
assert.equal(typeof image === "object" && image && "alt" in image ? image.alt : null, REPORT_PREVIEW_IMAGE_ALT);
assert.equal(meta.robots && typeof meta.robots === "object" && "index" in meta.robots ? meta.robots.index : null, false);
assert.equal(String(meta.openGraph?.url).includes("www.thehomefront.ai/report/"), true);
assert.equal(String(meta.openGraph?.url) === "https://www.thehomefront.ai", false);
assert.equal(
	reportPreviewMetadataLeaksLead(meta, ["Jane Lead", "jane@example.com", "442-436-8161", "5550100100"]),
	false,
);

const fallback = reportPreviewMetadata({ origin: "https://www.thehomefront.ai" });
assert.equal(fallback.title, "Your Market Analysis");
assert.equal(fallback.openGraph?.url, "https://www.thehomefront.ai");

const root = path.dirname(fileURLToPath(import.meta.url));
const layout = readFileSync(path.join(root, "../app/layout.tsx"), "utf8");
assert.equal(layout.includes("/photos/hero-d3.jpg"), true);
const reportLayout = readFileSync(path.join(root, "../app/report/[token]/layout.tsx"), "utf8");
assert.equal(reportLayout.includes("index: false"), true);

console.log("reportPreviewMeta tests passed");
