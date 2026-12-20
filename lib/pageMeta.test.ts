import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { pageMeta } from "./pageMeta";

const home = pageMeta({
	title: "North County San Diego Realtor | Veteran-Led HomeFront",
	socialTitle: "HomeFront Realty Group",
	description: "Find your next home with HomeFront's veteran-led team in North County San Diego and nationwide.",
	path: "/",
	image: {
		url: "/photos/team-four.jpg",
		width: 1728,
		height: 1296,
		alt: "The four members of the HomeFront real estate team",
	},
});

assert.equal(home.title, "North County San Diego Realtor | Veteran-Led HomeFront");
assert.equal(home.openGraph?.title, "HomeFront Realty Group");
assert.equal(home.twitter?.title, "HomeFront Realty Group");
assert.equal(String(home.description).includes("North County San Diego"), true);
assert.equal(String(home.description).includes("nationwide"), true);
assert.equal(home.openGraph?.description, home.description);
assert.equal(home.twitter?.description, home.description);
const ogImages = home.openGraph?.images;
const firstImage = Array.isArray(ogImages) ? ogImages[0] : ogImages;
assert.equal(typeof firstImage === "object" && firstImage && "url" in firstImage ? firstImage.url : firstImage, "/photos/team-four.jpg");

const fallback = pageMeta({
	title: "Buying a home | HomeFront",
	description: "Ask a local HomeFront agent to help.",
	path: "/buying",
});
assert.equal(fallback.openGraph?.title, "Buying a home | HomeFront");
assert.equal(fallback.twitter?.title, "Buying a home | HomeFront");

const homePage = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
assert.equal(homePage.includes('socialTitle: "HomeFront Realty Group"'), true);
assert.equal(homePage.includes("/photos/team-four.jpg"), true);
assert.equal(homePage.includes("North County San Diego"), true);
assert.equal(homePage.includes("nationwide"), true);
assert.equal(layout.includes('title: "HomeFront Realty Group"'), true);
assert.equal(layout.includes("North County San Diego Real Estate"), false);
assert.equal(layout.includes("North County San Diego"), true);
assert.equal(layout.includes("nationwide"), true);

console.log("pageMeta tests passed");
