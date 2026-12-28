import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { matchAdKeyword, normalizeAdKeyword } from "./adKeyword";
import {
	PCS_CONSENT,
	PCS_HEADLINE,
	PCS_KEYWORD_HEADLINES,
	PCS_META_DESCRIPTION,
	PCS_PAGE_TITLE,
	PCS_ARRIVAL_PLACEHOLDER,
	PCS_LOCATION_PLACEHOLDER,
	PCS_SMS,
	PCS_SUBMIT_LABEL,
	PCS_THANKS,
	pcsLeadNotes,
	pcsPageHeadline,
} from "./pcsLanding";
import { SELLER_ADDRESS_ERROR, SELLER_ADDRESS_LABEL, SELLER_CALL_NOW, SELLER_CHECK_LINES, SELLER_CMA_BADGE_SUFFIX, SELLER_CMA_POINTS, SELLER_CMA_REVEAL_SUBHEAD, SELLER_CMA_REVEAL_TITLE, SELLER_CMA_VALUE, SELLER_CONSENT, SELLER_CONSENT_SHORT, SELLER_FULL_TERMS_LINK, SELLER_CONSULT_LINE, SELLER_CONTACT_LABEL, SELLER_EMAIL_LABEL, SELLER_EMAIL_REQUIRED, SELLER_ESTIMATE_FALLBACK, SELLER_ESTIMATE_LABEL, SELLER_FULL_TERMS_ID, SELLER_HEADLINE, SELLER_HERO_LINE_ONE, SELLER_HERO_LINE_TWO, SELLER_KEYWORD_HEADLINES, SELLER_LOADING_LABEL, SELLER_LOOKUP_NOTE, SELLER_META_DESCRIPTION, SELLER_NEXT_LABEL, SELLER_NEXT_STEPS, SELLER_OFFER_LINE, SELLER_PAGE_TITLE, SELLER_PHONE_LABEL, SELLER_REPORT_HEADING, SELLER_SEND_TO_LABEL, SELLER_SEND_TO_PLACEHOLDER, SELLER_SUBMIT_LABEL, SELLER_TALK_PROMPT, SELLER_TEXT_NOW, SELLER_THANKS, SELLER_THANKS_BODY, sellerAddressOk, sellerEmailRequired, sellerPageHeadline, sellerPhoneEntered } from "./sellerLanding";
import { tcpaClickToAgreeText } from "./tcpaDisclosure";

assert.equal(normalizeAdKeyword("  What   is my HOUSE worth? "), "what is my house worth");
assert.equal(normalizeAdKeyword("Fallbrook+Homes+for+Sale"), "fallbrook homes for sale");
assert.equal(normalizeAdKeyword(["realtor", "ignored"]), "realtor");
assert.equal(normalizeAdKeyword(undefined), "");
assert.equal(matchAdKeyword("nope", { realtor: "Realtor" }), null);
assert.equal(matchAdKeyword("realtor", { realtor: "Realtor" }), "Realtor");

assert.equal(sellerPageHeadline(undefined, undefined), SELLER_HEADLINE);
assert.equal(sellerPageHeadline("home value"), "What is my home worth?");
assert.equal(sellerPageHeadline("what is my house worth?"), "What is my house worth?");
assert.equal(sellerPageHeadline("sell my house"), "Sell my house in North County");
assert.equal(sellerPageHeadline(undefined, "listing agent"), "A North County listing agent");
assert.equal(sellerPageHeadline("not a keyword", "home value"), "What is my home worth?");
assert.equal(sellerPageHeadline("<img src=x>", "sell my house"), "Sell my house in North County");
assert.equal(SELLER_HEADLINE, "What is my home worth?");
assert.equal(SELLER_HEADLINE.includes("North County"), false);
assert.equal(SELLER_HERO_LINE_ONE, "Instant Home");
assert.equal(SELLER_HERO_LINE_TWO, "Estimate.");
assert.equal(SELLER_ADDRESS_LABEL, "PROPERTY ADDRESS");
assert.equal(SELLER_LOOKUP_NOTE, "Nationwide data · Takes 5 seconds");
assert.equal(SELLER_OFFER_LINE, "Free 8+ page market analysis, delivered within 24 hours");
assert.equal(SELLER_CONSULT_LINE, "Optional free consultation after your report");
assert.deepEqual([...SELLER_CHECK_LINES], [
	"Free 8+ page market analysis",
	"Delivered within 24 hours",
	"Optional free consultation after your report",
]);
assert.equal(SELLER_TALK_PROMPT, "Prefer to talk with our team directly?");
assert.equal(SELLER_PAGE_TITLE.includes("North County"), false);
assert.equal(SELLER_PAGE_TITLE.includes("What Is My Home Worth?"), true);
assert.equal(SELLER_META_DESCRIPTION.includes("Comparative Market Analysis"), true);
assert.equal(SELLER_SUBMIT_LABEL, "Send My Free Report →");
assert.equal(SELLER_CONSENT, tcpaClickToAgreeText(SELLER_SUBMIT_LABEL));
assert.equal(SELLER_CONSENT.includes(`By tapping ${SELLER_SUBMIT_LABEL},`), true);
assert.equal(SELLER_CONSENT.includes("including by automated means"), true);
assert.equal(SELLER_CONSENT_SHORT, `By tapping ${SELLER_SUBMIT_LABEL}, you agree HomeFront Realty Group may call or text you about your report.`);
assert.equal(SELLER_FULL_TERMS_LINK, "Full terms below");
assert.equal(SELLER_FULL_TERMS_ID, "seller-full-terms");
assert.equal(SELLER_REPORT_HEADING, "Where should we send your full report?");
assert.equal(SELLER_SEND_TO_LABEL, "Where should we send your report?");
assert.equal(SELLER_SEND_TO_PLACEHOLDER, "Phone or email");
assert.equal(SELLER_EMAIL_LABEL, "Email");
assert.equal(SELLER_PHONE_LABEL, "Phone (optional, if you'd like a text)");
assert.equal(SELLER_EMAIL_REQUIRED, "Enter your email so we can send your report.");
assert.equal(sellerEmailRequired("ada@example.com"), true);
assert.equal(sellerEmailRequired("  "), false);
assert.equal(sellerPhoneEntered("4425550100"), true);
assert.equal(sellerPhoneEntered(""), false);
assert.equal(sellerAddressOk("1"), false);
assert.equal(sellerAddressOk("Fallbrook CA"), false);
assert.equal(sellerAddressOk("12 Main Street, Fallbrook"), true);
assert.equal(sellerAddressOk("420 E Fig St, Fallbrook, CA 92028"), true);
assert.equal(sellerAddressOk("4657 Silent Knoll Dr, Fallbrook, CA 92028"), true);
assert.equal(sellerAddressOk("350 Congress Ave, Austin, TX 78701"), true);
assert.equal(SELLER_ADDRESS_ERROR, "Enter the property address.");
assert.equal(SELLER_ESTIMATE_LABEL, "Get Instant Estimate →");
assert.equal(SELLER_LOADING_LABEL, "Looking up your home...");
assert.equal(SELLER_CONTACT_LABEL, "Phone or email");
assert.equal(sellerFormHasNameField(), false);

function sellerFormHasNameField(): boolean {
	const sellerFormSource = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
	return />\s*Name\s*</.test(sellerFormSource) || sellerFormSource.includes('autoComplete="name"');
}
assert.equal(SELLER_CMA_REVEAL_TITLE, "FREE");
assert.equal(SELLER_CMA_VALUE, "$250");
assert.equal(SELLER_CMA_BADGE_SUFFIX, "IN-DEPTH MARKET ANALYSIS");
assert.equal(SELLER_CMA_REVEAL_SUBHEAD, "Want the full picture? Free in-depth 8+ page analysis, delivered within 24 hours");
assert.deepEqual([...SELLER_CMA_POINTS], [
	"Free 8+ page market analysis, delivered within 24 hours",
	"Optional free consultation after your report",
	"Custom seller net sheet — what you'd walk away with",
]);
assert.equal(SELLER_ESTIMATE_FALLBACK.includes("8+ page"), true);
assert.equal(SELLER_ESTIMATE_FALLBACK.includes("10+ page"), false);
assert.equal(SELLER_META_DESCRIPTION.includes("8+ page"), true);
assert.equal(SELLER_THANKS, "Thank you — we received your request");
assert.equal(
	SELLER_THANKS_BODY,
	"A HomeFront representative has your address and is starting on your custom in-depth market analysis and seller net sheet. We'll deliver it within 24 hours.",
);
assert.equal(SELLER_NEXT_LABEL, "WHAT HAPPENS NEXT");
assert.deepEqual([...SELLER_NEXT_STEPS], [
	"We review real nearby sales and your property details",
	"We build your 8+ page custom CMA & seller net sheet",
	"We deliver your report within 24 hours",
]);
assert.equal(SELLER_TEXT_NOW, "Text us");
assert.equal(SELLER_CALL_NOW, "Call us");

assert.equal(pcsPageHeadline(undefined), PCS_HEADLINE);
assert.equal(pcsPageHeadline("military relocation"), "Military relocation");
assert.equal(pcsPageHeadline("PCS move"), "PCS moves and military relocation");
assert.equal(pcsPageHeadline(undefined, "pcs"), "PCS moves and military relocation");
assert.equal(pcsPageHeadline("gunnery sergeant"), PCS_HEADLINE);
assert.equal(PCS_HEADLINE, "PCS moves and military relocation");
assert.equal(PCS_HEADLINE.toLowerCase().includes("pcs"), true);
assert.equal(PCS_HEADLINE.toLowerCase().includes("military relocation"), true);
assert.equal(PCS_HEADLINE.includes("North County"), false);
assert.equal(PCS_PAGE_TITLE.toLowerCase().includes("pcs move"), true);
assert.equal(PCS_META_DESCRIPTION.toLowerCase().includes("military relocation"), true);
assert.equal(PCS_SUBMIT_LABEL, "Send my PCS info");
assert.equal(PCS_ARRIVAL_PLACEHOLDER, "e.g. June 2027");
assert.equal(PCS_LOCATION_PLACEHOLDER, "Base, city, or area");
assert.equal(pcsLeadNotes("June 2027", "Camp Pendleton", "buy"), "PCS move; arrival: June 2027; location: Camp Pendleton; looking to: buy");
assert.equal(pcsLeadNotes(" August ", " Oceanside ", "rent"), "PCS move; arrival: August; location: Oceanside; looking to: rent");

const pcsCopy = [PCS_HEADLINE, PCS_PAGE_TITLE, PCS_META_DESCRIPTION, PCS_SMS, PCS_SUBMIT_LABEL, PCS_CONSENT, PCS_THANKS, PCS_LOCATION_PLACEHOLDER, ...Object.values(PCS_KEYWORD_HEADLINES)].join("\n");
assert.equal(/\bfree\b|no[- ]obligation|local realtor|\bmortgage\b|\bloan\b|\bnmls\b|\bva\b|contractor|gunnery|gunny|gysgt/i.test(pcsCopy), false);
assert.equal(/\b(kienan|wubs)\b/i.test(PCS_SMS), false);
assert.equal(PCS_SMS.startsWith("Hi HomeFront"), false);
assert.equal(pcsCopy.includes("no contract"), false);

const sellerCopy = [SELLER_HEADLINE, SELLER_HERO_LINE_ONE, SELLER_HERO_LINE_TWO, SELLER_ADDRESS_LABEL, SELLER_LOOKUP_NOTE, SELLER_OFFER_LINE, SELLER_CONSULT_LINE, SELLER_TALK_PROMPT, SELLER_PAGE_TITLE, SELLER_META_DESCRIPTION, SELLER_SUBMIT_LABEL, SELLER_CONSENT, SELLER_REPORT_HEADING, SELLER_SEND_TO_LABEL, SELLER_SEND_TO_PLACEHOLDER, SELLER_THANKS, SELLER_THANKS_BODY, SELLER_NEXT_LABEL, ...SELLER_NEXT_STEPS, SELLER_TEXT_NOW, SELLER_CALL_NOW, SELLER_ESTIMATE_LABEL, SELLER_ESTIMATE_FALLBACK, SELLER_CMA_REVEAL_TITLE, SELLER_CMA_VALUE, SELLER_CMA_BADGE_SUFFIX, SELLER_CMA_REVEAL_SUBHEAD, ...SELLER_CMA_POINTS, ...Object.values(SELLER_KEYWORD_HEADLINES)].join("\n");
assert.equal(sellerCopy.includes("INSTANT HOME ESTIMATE"), false);
assert.equal(sellerCopy.includes("Enter your property address"), false);
assert.equal(sellerCopy.includes("Enter any US address"), false);
assert.equal(sellerCopy.includes("10+ page"), false);
assert.equal(/\bmortgage\b|\bloan\b|\bnmls\b|\blien\b|contractor|gunnery|gunny|gysgt|local realtor/i.test(sellerCopy), false);
assert.equal(/\b20\d\d\b/.test(sellerCopy + "\n" + pcsCopy), false);

const buyerPage = readFileSync(new URL("../components/site/BuyerTextLanding.tsx", import.meta.url), "utf8");
const buyerChrome = readFileSync(new URL("../components/site/BuyerLandingChrome.tsx", import.meta.url), "utf8");
const buyerVideo = readFileSync(new URL("../components/site/BuyerVideo.tsx", import.meta.url), "utf8");
const pcsPage = readFileSync(new URL("../components/site/PcsTextLanding.tsx", import.meta.url), "utf8");
const contactPage = readFileSync(new URL("../app/contact/AdContactView.tsx", import.meta.url), "utf8");
const consultPage = readFileSync(new URL("../app/consultation/page.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/site/SiteFooter.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/site/SiteHeader.tsx", import.meta.url), "utf8");
const cityFrame = readFileSync(new URL("../components/CityPageFrame.tsx", import.meta.url), "utf8");
const tiles = readFileSync(new URL("../components/site/ContactTiles.tsx", import.meta.url), "utf8");
const sellerPage = readFileSync(new URL("../components/site/SellerTextLanding.tsx", import.meta.url), "utf8");
const sellerForm = readFileSync(new URL("../components/site/SellerLeadForm.tsx", import.meta.url), "utf8");
const consultForm = readFileSync(new URL("../app/consultation/ConsultationForm.tsx", import.meta.url), "utf8");
const complianceFooter = readFileSync(new URL("../app/consultation/ComplianceFooter.tsx", import.meta.url), "utf8");
const appShell = readFileSync(new URL("../components/AppShell.tsx", import.meta.url), "utf8");
const stickyBar = readFileSync(new URL("../components/site/StickyContactBar.tsx", import.meta.url), "utf8");
const homeScreen = readFileSync(new URL("../components/site/HomeScreen.tsx", import.meta.url), "utf8");
const teamSection = readFileSync(new URL("../components/site/TeamSection.tsx", import.meta.url), "utf8");
const teamPage = readFileSync(new URL("../app/team/page.tsx", import.meta.url), "utf8");

assert.equal(/\bfree\b|no[- ]obligation/i.test(buyerPage), false);
assert.equal(/The conversation is free|Free, no-obligation|VA loan/i.test(contactPage), false);
assert.equal(/Coming in 2027: mortgage services/.test(footer), true);
assert.equal(footer.includes("/consultation"), true);
assert.equal(footer.includes("/contact/realtor"), true);
assert.equal(header.includes("← Home"), true);
assert.equal(header.includes("homeLink"), true);
assert.equal(cityFrame.includes("homeLink"), true);
assert.equal(cityFrame.includes("#101c2e"), true);
assert.equal(buyerPage.includes("#101c2e") || buyerChrome.includes("#101c2e"), true);
assert.equal(pcsPage.includes("#101c2e"), true);
assert.equal(buyerPage.includes("Send Me Matching Homes"), false);
assert.equal(buyerPage.includes("BUYER_SUBHEAD"), false);
assert.equal(buyerPage.includes("BUYER_SUBMIT_LABEL"), true);
assert.equal(buyerPage.includes("BUYER_CONTACT_LABEL"), true);
assert.equal(buyerPage.includes("Phone or email") || buyerPage.includes("BUYER_CONTACT_LABEL"), true);
assert.equal(buyerPage.includes("SavingsCard"), false);
assert.equal(buyerPage.includes("BUYER_AREAS"), false);
assert.equal(buyerPage.includes("BUYER_BUDGETS"), false);
assert.equal(buyerPage.includes("type=\"checkbox\""), false);
assert.equal(buyerPage.includes("BUYER_SEND_DISCLOSURE"), true);
assert.equal(buyerPage.includes("TcpaDisclosure"), true);
assert.equal(buyerPage.includes('buttonLabel={BUYER_SUBMIT_LABEL}'), true);
assert.equal(buyerPage.includes("BuyerConsentLine"), true);
assert.equal(buyerPage.includes("buyerTapConsent(consentedAt, BUYER_SEND_DISCLOSURE)"), true);
assert.equal(buyerPage.indexOf('{saving ? "Sending…" : BUYER_SUBMIT_LABEL}') < buyerPage.indexOf('id="buyer-lead-consent"'), true);
assert.equal(buyerPage.indexOf('id="buyer-lead-consent"') < buyerPage.indexOf("<BuyerContactButtons"), true);
assert.equal(/\bfree\b|no[- ]obligation/i.test("By tapping Connect with HomeFront, you agree HomeFront Realty Group may call or text you about your homes. Full terms below"), false);
assert.equal(buyerPage.includes("BuyerWhatYouGet"), true);
assert.equal(buyerPage.includes("<BuyerContactButtons"), true);
assert.equal(buyerChrome.includes("export function BuyerContactButtons"), true);
assert.equal(buyerPage.includes("BUYER_HERO_LINE_ONE"), true);
assert.equal(buyerPage.includes("BUYER_HERO_LINE_TWO"), true);
assert.equal(buyerChrome.includes("BuyerVideo"), true);
assert.equal(buyerVideo.includes("SellerVideo"), true);
assert.equal(buyerPage.includes("#fbbf24"), true);
assert.equal(buyerChrome.includes("data-hf-buyer-page"), true);
assert.equal(pcsPage.includes("Send my timing"), false);
assert.equal(pcsPage.includes("PCS_SUBHEAD"), false);
assert.equal(pcsPage.includes("PCS_SUBMIT_LABEL"), true);
assert.equal(pcsPage.includes("Approximate arrival date"), true);
assert.equal(pcsPage.includes("Looking to buy or rent?"), true);
assert.equal(pcsPage.includes("pcsLeadNotes"), true);
assert.equal(pcsPage.includes("type=\"checkbox\""), false);
assert.equal(pcsPage.includes("PCS_CONSENT"), true);
assert.equal(pcsPage.includes("LeadConsentShort"), true);
assert.equal(pcsPage.includes('about="your move"'), true);
assert.equal(pcsPage.includes("consent_text: PCS_CONSENT"), true);
assert.equal(pcsPage.indexOf('id="pcs-lead-consent"') < pcsPage.indexOf('{saving ? "Sending…" : PCS_SUBMIT_LABEL}'), true);
assert.equal(pcsPage.indexOf("<ContactTiles") < pcsPage.indexOf('id="pcs-full-terms"'), true);
assert.equal(pcsPage.indexOf("<TeamPhoto") < pcsPage.indexOf("<ContactTiles"), true);
assert.equal(buyerPage.includes("pb-28") || buyerChrome.includes("pb-28"), true);
assert.equal(pcsPage.includes("pb-28"), true);
assert.equal(sellerPage.includes("pb-28"), true);
assert.equal(sellerPage.includes("data-hf-seller-page"), true);
assert.equal(sellerPage.includes("Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(buyerPage.includes("Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224") || buyerChrome.includes("Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(pcsPage.includes("Kienan Wubs, DRE #02044387 | HomeFront Realty Group | Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(footer.includes("Brokered by Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(complianceFooter.includes("Brokered by Stemmerman Realty Group, DRE #02160224"), true);
assert.equal(sellerForm.includes("data-hf-seller-form"), true);
assert.equal(sellerForm.includes("type=\"checkbox\""), false);
assert.equal(sellerForm.includes("SELLER_SEND_TO_LABEL"), true);
assert.equal(sellerForm.includes("SELLER_EMAIL_LABEL"), false);
assert.equal(sellerForm.includes('htmlFor="email"'), true);
assert.equal(sellerForm.includes("SELLER_PHONE_LABEL"), true);
assert.equal(sellerForm.includes('id="email"'), true);
assert.equal(sellerForm.includes('name="email"'), true);
assert.equal(sellerForm.includes('type="email"'), true);
assert.equal(sellerForm.includes('inputMode="email"'), true);
assert.equal(sellerForm.includes('autoComplete="email"'), true);
assert.equal(sellerForm.includes('id="hv-email"'), true);
assert.equal(sellerForm.includes("Email (optional)"), true);
assert.equal(sellerForm.includes("Where to send your full report"), true);
assert.equal(sellerForm.indexOf('id="hv-email"') > sellerForm.indexOf("SELLER_ADDRESS_LABEL"), true);
assert.equal(sellerForm.indexOf('id="hv-email"') < sellerForm.lastIndexOf("SELLER_ESTIMATE_LABEL"), true);
assert.equal(sellerForm.slice(sellerForm.indexOf('id="hv-email"'), sellerForm.indexOf('id="hv-email"') + 520).includes("required"), false);
assert.equal(sellerForm.includes('if (event.animationName === "hf-on-autofill") setEmail(event.currentTarget.value);'), true);
assert.equal(sellerForm.includes("addressAutofilled.current"), true);
assert.equal(sellerForm.includes('id="tel"'), true);
assert.equal(sellerForm.includes('name="tel"'), true);
assert.equal(sellerForm.includes('type="tel"'), true);
assert.equal(sellerForm.includes('inputMode="tel"'), true);
assert.equal(sellerForm.includes('autoComplete="tel"'), true);
assert.equal(sellerForm.includes('autoComplete="on"'), false);
assert.equal(sellerForm.includes("sms_consent: phoneConsent"), true);
assert.equal(sellerForm.includes("sellerPhoneEntered(phone)"), true);
assert.equal(sellerForm.includes("SampleCmaDemo"), true);
assert.equal(sellerForm.includes("SellerVideo"), true);
assert.equal(sellerForm.includes("mt-4 mb-24 block overflow-hidden rounded-[18px]"), false);
assert.equal(sellerForm.includes("mt-4 block overflow-hidden rounded-[18px] border border-[#2b4568]"), true);
assert.equal(sellerForm.includes("SELLER_CHECK_LINES"), true);
assert.equal(sellerForm.includes("SELLER_SUBMIT_LABEL"), true);
assert.equal(sellerForm.includes("contactReady"), false);
assert.equal(sellerForm.includes("SELLER_SEND_TO_LABEL"), true);
assert.equal(sellerPage.includes("md:max-w-5xl"), true);
assert.equal(sellerForm.includes("autoComplete=\"name\""), false);
assert.equal(sellerForm.includes('autoComplete="street-address"'), true);
assert.equal(sellerForm.includes('name="street-address"'), true);
assert.equal(sellerForm.includes("disclosure_version") || sellerForm.includes("tapConsentRecord"), true);
assert.equal(sellerForm.includes("TcpaDisclosure"), true);
assert.equal(sellerForm.includes("buttonLabel={SELLER_SUBMIT_LABEL}"), true);
assert.equal(sellerForm.includes("SELLER_CONSENT_SHORT"), true);
assert.equal(sellerForm.includes("SELLER_FULL_TERMS_ID"), true);
assert.equal(sellerForm.includes("SELLER_FULL_TERMS_LINK"), true);
assert.equal(sellerForm.includes("tapConsentRecord(consentedAt, SELLER_CONSENT)"), true);
assert.equal(sellerForm.includes("sellerLookupNoteFor"), true);
assert.equal(sellerForm.includes("SELLER_HERO_LINE_ONE"), true);
assert.equal(sellerForm.includes("SELLER_HERO_LINE_TWO"), true);
assert.equal(sellerForm.includes("data-hf-cta=\"\""), true);
assert.equal(sellerForm.includes("bg-[#172840]"), true);
assert.equal(sellerForm.includes("bg-white px-3 py-2 text-[#14233a]"), false);
assert.equal(sellerForm.includes("bg-[#fef3c7]"), false);
assert.equal(sellerForm.includes("w-full items-center justify-center rounded-full bg-[#fbbf24]"), true);
assert.equal(sellerForm.includes("missing_consent"), false);
assert.equal(sellerForm.includes("Want your real price"), false);
assert.equal(sellerForm.lastIndexOf("SELLER_CMA_BADGE_SUFFIX") < sellerForm.lastIndexOf("SELLER_CMA_REVEAL_SUBHEAD"), true);
assert.equal(sellerForm.lastIndexOf("SELLER_CMA_REVEAL_SUBHEAD") < sellerForm.lastIndexOf("SELLER_CMA_POINTS.map"), true);
assert.equal(sellerForm.lastIndexOf("SELLER_CMA_POINTS.map") < sellerForm.lastIndexOf("SELLER_SUBMIT_LABEL"), true);
assert.equal(sellerForm.lastIndexOf("SELLER_CONSENT_SHORT") < sellerForm.lastIndexOf("{saving ? \"Sending…\" : SELLER_SUBMIT_LABEL}"), true);
assert.equal(sellerForm.lastIndexOf("{saving ? \"Sending…\" : SELLER_SUBMIT_LABEL}") < sellerForm.lastIndexOf("TcpaDisclosure"), true);
assert.equal(sellerForm.lastIndexOf("TeamPhoto className=\"mt-6 block\"") < sellerForm.lastIndexOf("TcpaDisclosure"), true);
assert.equal(consultForm.includes("type=\"checkbox\""), false);
assert.equal(consultForm.includes("checkbox\" required"), false);
assert.equal(consultForm.includes("TcpaDisclosure"), true);
assert.equal(consultForm.includes("buttonLabel={button}"), true);
assert.equal(consultForm.lastIndexOf("TcpaDisclosure") < consultForm.lastIndexOf("{state === \"saving\" ? \"Sending request…\" : button}"), true);
assert.equal(footer.includes("pb-28"), true);
assert.equal(complianceFooter.includes("pb-28"), true);
assert.equal(footer.includes("GiveBackNote"), false);
assert.equal(buyerPage.includes("GiveBackNote"), false);
assert.equal(buyerChrome.includes("GiveBackNote"), false);
assert.equal(pcsPage.includes("GiveBackNote"), false);
assert.equal(sellerPage.includes("GiveBackNote"), false);
assert.equal(complianceFooter.includes("GiveBackNote"), false);
assert.equal(appShell.includes("GiveBackNote"), false);
assert.equal(footer.includes("10% of all proceeds"), false);
assert.equal(buyerPage.includes("#172840"), true);
assert.equal(buyerChrome.includes("#172840"), true);
assert.equal(pcsPage.includes("#172840"), true);
assert.equal(buyerPage.includes("bg-white"), true);
assert.equal(pcsPage.includes("#0f1b2d"), true);
assert.equal(stickyBar.includes('offer === "buyer" || offer === "pcs"'), true);
assert.equal(homeScreen.includes("showTeamLink={false}"), true);
assert.equal(homeScreen.includes("LocalListingsCarousel"), true);
assert.equal(homeScreen.includes("SavingsCard"), false);
assert.equal(homeScreen.indexOf("See the full market update") < homeScreen.indexOf("<LocalListingsCarousel"), true);
assert.equal(homeScreen.indexOf("<LocalListingsCarousel") < homeScreen.indexOf("<TeamSection"), true);
assert.equal(teamSection.includes("formatPhone"), false);
assert.equal(teamSection.includes(">Text<"), false);
assert.equal(teamSection.includes(">Call<"), false);
assert.equal(teamPage.includes("formatPhone"), false);
assert.equal(footer.includes("w-[156px]"), true);
assert.equal(consultPage.includes('surface="navy"'), true);
assert.equal(tiles.includes("ChatBubbleIcon"), true);
assert.equal(tiles.includes("Call us"), true);
assert.equal(/\bmortgage\b|\bloan\b|\blien\b|contractor|gunnery|gunny|gysgt/i.test(buyerPage + buyerChrome + pcsPage + contactPage + consultPage), false);
assert.equal(/\bfree\b|no[- ]obligation|local realtor/i.test(buyerPage + buyerChrome), false);

console.log("ad landing tests passed");
