import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	NEIGHBOR_NEWS,
	NEIGHBOR_NEWS_ALERT_HEADING,
	NEIGHBOR_NEWS_HUB_TITLE,
	NEIGHBOR_NEWS_WORTH_CTA,
	neighborNewsBySlug,
	neighborNewsCopy,
	neighborNewsHeadline,
	neighborNewsJsonLd,
	neighborNewsPath,
	neighborNewsSitemapPaths,
	neighborNewsSlug,
	neighborNewsStaticSlugs,
	type NeighborNewsEntry,
} from "./neighborNews";
import { indexableSitemapPaths } from "./siteSitemap";

const banned = /\bmortgage\b|\bloan\b|\brate\b|VA loan|contractor|gunnery|gunny|gysgt/i;

assert.deepEqual([...NEIGHBOR_NEWS], []);
assert.equal(NEIGHBOR_NEWS_HUB_TITLE, "Recent Neighbor News & Just-Sold Updates");
assert.equal(NEIGHBOR_NEWS_WORTH_CTA, "What's Your Home Worth?");
assert.equal(NEIGHBOR_NEWS_ALERT_HEADING, "Want neighborhood sale alerts?");
assert.deepEqual(neighborNewsSitemapPaths(), ["/neighbor-news"]);
assert.deepEqual(neighborNewsStaticSlugs(), []);
assert.equal(neighborNewsBySlug("123-example-st-fallbrook-ca"), undefined);

assert.equal(neighborNewsSlug("123 Example St", "Fallbrook"), "123-example-st-fallbrook-ca");
assert.equal(neighborNewsPath("123-example-st-fallbrook-ca"), "/neighbor-news/123-example-st-fallbrook-ca");

const fixture: NeighborNewsEntry = {
	slug: neighborNewsSlug("123 Example St", "Fallbrook"),
	streetAddress: "123 Example St",
	city: "Fallbrook",
	state: "CA",
	zip: "92028",
	kind: "just-sold",
	summary: "A confirmed closed sale used only in this unit test.",
	neighborhoodNotes: ["In-town Fallbrook streets sit near Main Avenue."],
	beds: 3,
	baths: 2,
	eventDate: "Closed sale",
};

assert.equal(neighborNewsBySlug(fixture.slug, [fixture])?.streetAddress, "123 Example St");
assert.equal(neighborNewsHeadline(fixture), "Just sold: 123 Example St, Fallbrook, CA");
assert.deepEqual(neighborNewsSitemapPaths([fixture]), ["/neighbor-news", "/neighbor-news/123-example-st-fallbrook-ca"]);
assert.deepEqual(neighborNewsStaticSlugs([fixture]), [{ slug: "123-example-st-fallbrook-ca" }]);

const jsonLd = neighborNewsJsonLd(fixture);
assert.equal(jsonLd["@type"], "WebPage");
assert.equal(jsonLd.url, "https://www.thehomefront.ai/neighbor-news/123-example-st-fallbrook-ca");
const about = jsonLd.about as { address: { streetAddress: string; addressLocality: string; postalCode: string } };
assert.equal(about.address.streetAddress, "123 Example St");
assert.equal(about.address.addressLocality, "Fallbrook");
assert.equal(about.address.postalCode, "92028");
assert.equal(banned.test(neighborNewsCopy(fixture)), false);

const liveSitemap = indexableSitemapPaths();
assert.equal(liveSitemap.includes("/neighbor-news"), true);
assert.equal(liveSitemap.some((path) => path.startsWith("/neighbor-news/")), false);

const withFixture = indexableSitemapPaths(undefined, [fixture]);
assert.equal(withFixture.includes("/neighbor-news/123-example-st-fallbrook-ca"), true);

const hub = readFileSync(new URL("../app/neighbor-news/page.tsx", import.meta.url), "utf8");
const detail = readFileSync(new URL("../app/neighbor-news/[slug]/page.tsx", import.meta.url), "utf8");
const form = readFileSync(new URL("../components/site/NeighborNewsAlertForm.tsx", import.meta.url), "utf8");
const organic = readFileSync(new URL("../components/site/OrganicPage.tsx", import.meta.url), "utf8");
const cityGuide = readFileSync(new URL("../components/site/CityGuide.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/site/SiteFooter.tsx", import.meta.url), "utf8");

assert.equal(hub.includes("NEIGHBOR_NEWS_HUB_TITLE"), true);
assert.equal(hub.includes("NEIGHBOR_NEWS_WORTH_CTA"), true);
assert.equal(hub.includes("NeighborNewsAlertForm"), true);
assert.equal(detail.includes("generateMetadata"), true);
assert.equal(detail.includes("neighborNewsJsonLd"), true);
assert.equal(detail.includes("generateStaticParams"), true);
assert.equal(detail.includes("dynamicParams = false"), true);
assert.equal(detail.includes("/consultation?offer=seller") || detail.includes("HomeWorthCta"), true);
assert.equal(form.includes("/api/lead"), true);
assert.equal(form.includes("NEIGHBOR_NEWS_CONTACT_LABEL"), true);
assert.equal(form.includes("type=\"checkbox\""), false);
assert.equal(form.includes("EITHER_CHANNEL_CONSENT"), true);
assert.equal(form.includes("LeadConsentShort"), true);
assert.equal(form.includes('about="your neighborhood alerts"'), true);
assert.equal(form.includes("consent_text: EITHER_CHANNEL_CONSENT"), true);
assert.equal(form.indexOf('id="neighbor-news-lead-consent"') < form.indexOf('{saving ? "Sending…" : NEIGHBOR_NEWS_SUBMIT_LABEL}'), true);
assert.equal(form.indexOf('{saving ? "Sending…" : NEIGHBOR_NEWS_SUBMIT_LABEL}') < form.indexOf('id="neighbor-news-full-terms"'), true);
assert.equal(organic.includes("#101c2e"), true);
assert.equal(organic.includes("#172840") || hub.includes("#172840"), true);
assert.equal(cityGuide.includes("What's My Home Worth?") || cityGuide.includes("What&apos;s My Home Worth?"), true);
assert.equal(cityGuide.includes("/consultation?offer=seller"), true);
assert.equal(footer.includes('href="/blog"'), true);
assert.equal(banned.test(hub + detail + form), false);
assert.equal(hub.includes("just sold for"), false);
assert.equal(/\$[0-9]/.test(hub), false);

console.log("neighbor news tests passed");
