import { strict as assert } from "node:assert";
import { HERO_PHOTOS, heroPhotoFromSearch } from "./heroOptions";

assert.equal(heroPhotoFromSearch(""), null);
assert.equal(heroPhotoFromSearch("?photo=9"), null);
assert.equal(heroPhotoFromSearch("?photo=6"), null);
assert.equal(heroPhotoFromSearch("?logo=a"), null);
assert.equal(heroPhotoFromSearch("?photo=1")?.photoId, "31817157");
assert.equal(heroPhotoFromSearch("photo=4")?.photographer, "Ahmet ÇÖTÜR");
assert.equal(heroPhotoFromSearch("?photo=team")?.src, "/photos/team-four.jpg");
assert.equal(heroPhotoFromSearch("?photo=kienan")?.layout, "panel");
assert.equal(heroPhotoFromSearch("?photo=kienan")?.src, "/photos/team-kienan.jpg");
assert.equal(Object.keys(HERO_PHOTOS).length, 6);
for (const photo of Object.values(HERO_PHOTOS)) {
	if (photo.layout === "panel") assert.equal(photo.source.startsWith("/photos/"), true);
	else assert.equal(photo.source.startsWith("https://www.pexels.com/photo/"), true);
	assert.equal(/person|people|flag/i.test(photo.alt), false);
}

console.log("hero option tests passed");
