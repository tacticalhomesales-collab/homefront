import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SdmlsDisclaimer, {
	SDMLS_IDX_MINIMUM,
	sdmlsDisclaimerDate,
	sdmlsRule1216s,
} from "../components/idx/SdmlsDisclaimer";
import { IDX_PUBLIC } from "./ihfKestrel";

assert.equal(IDX_PUBLIC, false);

const sampleDate = sdmlsDisclaimerDate(new Date("2027-01-02T20:00:00.000Z"));
assert.equal(sampleDate, "Jan 2, 2027");

const rule = sdmlsRule1216s("Jan 2, 2027");
assert.equal(
	rule,
	"Based on information from the San Diego MLS as of Jan 2, 2027. All data, including all measurements and calculations of area, is obtained from various sources and has not been, and will not be, verified by broker or MLS. All information should be independently reviewed and verified for accuracy. Properties may or may not be listed by the office/agent presenting the information.",
);
assert.equal(
	SDMLS_IDX_MINIMUM,
	"This information is deemed reliable but not guaranteed. You should rely on this information only to decide whether or not to further investigate a particular property. BEFORE MAKING ANY OTHER DECISION, YOU SHOULD PERSONALLY INVESTIGATE THE FACTS (e.g. square footage and lot size) with the assistance of an appropriate professional. You may use this information only to identify properties you may be interested in investigating further. All uses except for personal, non-commercial use in accordance with the foregoing purpose are prohibited. Redistribution or copying of this information, any photographs or video tours is strictly prohibited. This information is derived from the Internet Data Exchange (IDX) service provided by San Diego MLS. Displayed property listings may be held by a brokerage firm other than the broker and/or agent responsible for this display. The information and any photographs and video tours and the compilation from which they are derived is protected by copyright. Compilation © 2027 San Diego MLS.",
);

const html = renderToStaticMarkup(createElement(SdmlsDisclaimer));
assert.equal(html.includes("Based on information from the San Diego MLS as of "), true);
assert.equal(html.includes(sdmlsDisclaimerDate()), true);
assert.equal(html.includes("All data, including all measurements and calculations of area"), true);
assert.equal(html.includes("BEFORE MAKING ANY OTHER DECISION, YOU SHOULD PERSONALLY INVESTIGATE THE FACTS"), true);
assert.equal(html.includes("Compilation © 2027 San Diego MLS."), true);
assert.equal(html.includes("text-xs"), true);
assert.equal(html.includes("#9fb3c8"), true);
assert.equal(html.includes("border-[#2b4568]"), true);

const footer = readFileSync(new URL("../components/site/SiteFooter.tsx", import.meta.url), "utf8");
const idxSearch = readFileSync(new URL("../components/idx/IdxSearchPage.tsx", import.meta.url), "utf8");
assert.equal(footer.includes("SdmlsDisclaimer"), true);
assert.equal(footer.includes("home && !adLanding"), true);
assert.equal(footer.includes("/consultation"), true);
assert.equal(footer.includes("/contact/realtor"), true);
assert.equal(idxSearch.includes("<SdmlsDisclaimer />"), true);
assert.equal(idxSearch.includes("IDX_PUBLIC"), false);

console.log("sdmlsDisclaimer tests passed");
