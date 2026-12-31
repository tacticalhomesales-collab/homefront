import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import {
	IDX_PUBLIC,
	IHF_KESTREL_CONFIG_SCRIPT,
	IHF_KESTREL_SCRIPT_SRC,
	IHF_PAGE_EMBED_SCRIPT,
	IHF_QUICK_SEARCH_WIDGET_SCRIPT,
} from "./ihfKestrel";
import { indexableSitemapPaths } from "./siteSitemap";

assert.equal(typeof IDX_PUBLIC, "boolean");
assert.equal(readFileSync(new URL("./ihfKestrel.ts", import.meta.url), "utf8").includes("export const IDX_PUBLIC ="), true);
assert.equal(IHF_KESTREL_SCRIPT_SRC, "https://kestrel.idxhome.com/ihf-kestrel.js");
assert.equal(
	IHF_KESTREL_CONFIG_SCRIPT,
	`	window.ihfKestrel = window.ihfKestrel || {};
	ihfKestrel.config = {
		platform: "custom",
		authenticationToken: "89a78358-1b6d-4a65-a3cb-8635e2147f3d",
	};`,
);
assert.equal(IHF_PAGE_EMBED_SCRIPT, `    document.currentScript.replaceWith(ihfKestrel.render());`);
assert.equal(
	IHF_QUICK_SEARCH_WIDGET_SCRIPT,
	`	document.currentScript.replaceWith(ihfKestrel.render({
		"component": "quickSearchWidget",
		"style": "universal"
	}));`,
);

const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const embed = readFileSync(new URL("../components/idx/IdxEmbed.tsx", import.meta.url), "utf8");
const widget = readFileSync(new URL("../components/idx/HomeListingsWidget.tsx", import.meta.url), "utf8");
const quickSearch = readFileSync(new URL("../components/idx/QuickSearchWidget.tsx", import.meta.url), "utf8");
const idxPage = readFileSync(new URL("../app/idx/page.tsx", import.meta.url), "utf8");
const homesPage = readFileSync(new URL("../app/homes-for-sale/page.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site/SiteHeader.tsx", import.meta.url), "utf8");
const homeScreen = readFileSync(new URL("../components/site/HomeScreen.tsx", import.meta.url), "utf8");
const buyingLanding = readFileSync(new URL("../components/site/BuyingLanding.tsx", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../lib/siteSitemap.ts", import.meta.url), "utf8");
const fallback = readFileSync(new URL("../components/idx/HomesForSaleFallback.tsx", import.meta.url), "utf8");
const robots = readFileSync(new URL("../app/robots.ts", import.meta.url), "utf8");
const proxy = readFileSync(new URL("../proxy.ts", import.meta.url), "utf8");

assert.equal(layout.includes("IHF_KESTREL_SCRIPT_SRC"), true);
assert.equal(layout.includes("IHF_KESTREL_CONFIG_SCRIPT"), true);
assert.equal(layout.includes("https://kestrel.idxhome.com/ihf-kestrel.js") || layout.includes("IHF_KESTREL_SCRIPT_SRC"), true);
assert.equal(embed.includes("document.createElement(\"script\")"), true);
assert.equal(embed.includes("script.text"), true);
assert.equal(widget.includes("HOME_LISTINGS_WIDGET_CODE"), true);
assert.equal(widget.includes('HOME_LISTINGS_WIDGET_CODE = ""'), true);
assert.equal(quickSearch.includes("IHF_QUICK_SEARCH_WIDGET_SCRIPT"), true);
assert.equal(homeScreen.includes("QuickSearchWidget"), true);
assert.equal(buyingLanding.includes("QuickSearchWidget"), true);
assert.equal(idxPage.includes('dynamic = "force-dynamic"'), true);
assert.equal(idxPage.includes("searchParams"), true);
assert.equal(homesPage.includes("Homes for Sale in North San Diego County"), true);
assert.equal(homesPage.includes("Fallbrook, Temecula, Oceanside, Bonsall, and Vista"), true);
assert.equal(header.includes("IDX_PUBLIC"), true);
assert.equal(header.includes('{ href: "/homes-for-sale", label: "Search Homes" }'), true);
assert.equal(header.includes('{ href: "/idx"'), false);
assert.equal(homeScreen.includes("IDX_PUBLIC"), true);
assert.equal(homeScreen.includes("Homes for sale near Fallbrook, Temecula & Oceanside"), true);
assert.equal(homeScreen.includes("Search all homes"), true);
assert.equal(homeScreen.includes('href="/homes-for-sale"'), true);
assert.equal(homeScreen.includes("HomeListingsWidget"), true);
assert.equal(homeScreen.indexOf("<QuickSearchWidget") < homeScreen.indexOf("<HomeListingsWidget"), true);
assert.equal(homeScreen.indexOf("<HomeListingsWidget") < homeScreen.indexOf("Search all homes"), true);
assert.equal(buyingLanding.includes("IDX_PUBLIC"), true);
assert.equal(buyingLanding.includes("Search Homes"), true);
assert.equal(buyingLanding.includes('href="/homes-for-sale"'), true);
assert.equal(sitemap.includes("IDX_PUBLIC"), true);
assert.equal(sitemap.includes('"/homes-for-sale"'), true);
assert.equal(indexableSitemapPaths().includes("/homes-for-sale"), IDX_PUBLIC);
assert.equal(sitemap.includes('"/idx"'), false);
assert.equal(idxPage.includes("robots:"), true);
assert.equal(homesPage.includes("robots:"), true);
assert.equal(homesPage.includes('fallbackHref="/idx?path=/listings"'), true);
assert.equal(fallback.includes("4000"), true);
assert.equal(fallback.includes("/idx?path=/listings") || homesPage.includes("/idx?path=/listings"), true);
assert.equal(quickSearch.includes("quickSearch"), true);
assert.equal(embed.includes("styleQuickSearchShadow"), true);
assert.equal(robots.includes("/idx"), false);
assert.equal(proxy.includes("/idx"), false);
assert.equal(proxy.includes("/homes-for-sale"), false);

const newCopy = [
	homesPage,
	idxPage,
	widget,
	quickSearch,
	"Homes for sale near Fallbrook, Temecula & Oceanside",
	"Search all homes",
	"Search Homes",
	"Browse listings in Fallbrook, Temecula, Oceanside, Bonsall, and Vista with HomeFront Realty Group.",
].join("\n");
assert.equal(/\bfree\b|no[- ]obligation|local realtor|gunnery|gunny|gysgt|\bmortgage\b|\bloan\b|\brate\b/i.test(newCopy), false);

console.log("ihfKestrel tests passed");
