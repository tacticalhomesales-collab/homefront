import { strict as assert } from "node:assert";
import { CITY_GUIDES, cityGuideWordCount } from "./cityGuides";
import { QUALIFY_AREAS } from "../qualify/match";

const banned = /referral|\bnmls\b|calhfa|loan originator|\bapr\b|median|testimonial|\$/i;

for (const area of QUALIFY_AREAS) {
	const guide = CITY_GUIDES[area.id];
	assert.ok(guide, `missing guide for ${area.id}`);
	const words = cityGuideWordCount(guide);
	assert.ok(words >= 600 && words <= 900, `${area.id} has ${words} words`);
	const text = [
		...guide.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
		...guide.faqs.flatMap((faq) => [faq.question, faq.answer]),
	].join("\n");
	assert.equal(banned.test(text), false, `${area.id} contains banned copy`);
	assert.ok(guide.faqs.length >= 3, `${area.id} needs an FAQ`);
}
