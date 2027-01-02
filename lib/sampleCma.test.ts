import { readFileSync, existsSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	SAMPLE_CMA_COVER_THUMB,
	SAMPLE_CMA_DOWNLOAD_EVENT,
	SAMPLE_CMA_DOWNLOAD_LABEL,
	SAMPLE_CMA_HEADING,
	SAMPLE_CMA_NOTE,
	SAMPLE_CMA_PAGES,
	SAMPLE_CMA_PAGE_TITLES,
	SAMPLE_CMA_PDF_HREF,
	SAMPLE_CMA_VIEW_EVENT,
	SELLER_ADDRESS_FIELD_ID,
} from "./sampleCma";

assert.equal(SAMPLE_CMA_HEADING, "Here's what you'll get");
assert.equal(SAMPLE_CMA_NOTE, "Sample report · example data");
assert.equal(SAMPLE_CMA_DOWNLOAD_LABEL, "Download sample (PDF)");
assert.equal(SAMPLE_CMA_PDF_HREF, "/sample-cma/HomeFront-Sample-Market-Analysis-web.pdf");
assert.equal(SAMPLE_CMA_VIEW_EVENT, "sample_cma_view");
assert.equal(SAMPLE_CMA_DOWNLOAD_EVENT, "sample_cma_download");
assert.equal(SELLER_ADDRESS_FIELD_ID, "seller-property-address");
assert.equal(SAMPLE_CMA_PAGES.length, 9);
assert.deepEqual(
	SAMPLE_CMA_PAGES.map((page) => page.title),
	[...SAMPLE_CMA_PAGE_TITLES],
);
assert.equal(SAMPLE_CMA_PAGES[0]?.alt, "Sample market analysis page 1: Cover");
assert.equal(SAMPLE_CMA_PAGES[1]?.alt, "Sample market analysis page 2: Executive Summary");
assert.equal(SAMPLE_CMA_PAGES[8]?.alt, "Sample market analysis page 9: How We'll Walk Through This");

const publicRoot = new URL("../public/", import.meta.url);
assert.equal(existsSync(new URL(`.${SAMPLE_CMA_PDF_HREF}`, publicRoot)), true);
assert.equal(existsSync(new URL(`.${SAMPLE_CMA_COVER_THUMB}`, publicRoot)), true);
for (const page of SAMPLE_CMA_PAGES) {
	assert.equal(existsSync(new URL(`.${page.src}`, publicRoot)), true);
}

const demo = readFileSync(new URL("../components/site/SampleCmaDemo.tsx", import.meta.url), "utf8");
assert.equal(demo.includes("loading=\"lazy\""), true);
assert.equal(demo.includes("priority"), false);
assert.equal(demo.includes("SAMPLE_CMA_VIEW_EVENT"), true);
assert.equal(demo.includes("SAMPLE_CMA_DOWNLOAD_EVENT"), true);
assert.equal(demo.includes("Escape"), true);
assert.equal(demo.includes("Get my report"), false);
assert.equal(demo.includes("SAMPLE_CMA_HEADING"), true);
assert.equal(/\bmortgage\b|\bloan\b|\brate\b|\bpayment\b|gunnery|gunny|gysgt/i.test(demo), false);

const sellerForm = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
assert.equal(sellerForm.includes("SampleCmaDemo"), true);
assert.equal(sellerForm.includes("SELLER_VALUE_BUTTON"), true);
assert.equal(sellerForm.includes("SELLER_EMAIL_OPTIONAL_LABEL"), true);
assert.equal(sellerForm.includes('htmlFor="hv-email"'), true);
assert.equal(sellerForm.includes("SELLER_MOBILE_LABEL"), true);
assert.equal(sellerForm.includes("SELLER_ADDRESS_FIELD_ID"), true);
assert.equal(sellerForm.includes("contactReady"), false);
assert.equal(sellerForm.includes("SellerVideo"), true);
assert.equal(sellerForm.indexOf("<SellerVideo") < sellerForm.indexOf("<SampleCmaDemo"), true);

console.log("sampleCma tests passed");
