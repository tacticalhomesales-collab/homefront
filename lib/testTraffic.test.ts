import { strict as assert } from "node:assert";
import {
	isAutomationUserAgent,
	isPreviewHost,
	isSilentKnollTestAddress,
	isTestTraffic,
	normalizeTestAddress,
} from "./testTraffic";

assert.equal(isTestTraffic({}), false);
assert.equal(isTestTraffic({ hfTest: "1" }), true);
assert.equal(isTestTraffic({ hfTest: true }), true);
assert.equal(isTestTraffic({ requestUrl: "https://www.thehomefront.ai/api/lead?hf_test=1" }), true);
assert.equal(isTestTraffic({ pageUrl: "https://www.thehomefront.ai/consultation?offer=seller&hf_test=1" }), true);
assert.equal(isTestTraffic({ cookieHeader: "a=b; hf_test=1" }), true);
assert.equal(isTestTraffic({ vercelEnv: "preview" }), true);
assert.equal(isTestTraffic({ vercelEnv: "development" }), true);
assert.equal(isTestTraffic({ vercelEnv: "production" }), false);
assert.equal(isTestTraffic({ host: "homefront-git-preview.vercel.app" }), true);
assert.equal(isTestTraffic({ origin: "https://homefront-abc.vercel.app" }), true);
assert.equal(isTestTraffic({ pageUrl: "https://site.preview.thehomefront.ai/consultation" }), true);
assert.equal(isTestTraffic({ requestUrl: "https://preview.example/api/lead" }), false);
assert.equal(isTestTraffic({ userAgent: "Mozilla/5.0 HeadlessChrome/120.0" }), true);
assert.equal(isTestTraffic({ userAgent: "Playwright/1.40" }), true);
assert.equal(isTestTraffic({ userAgent: "Mozilla/5.0 Puppeteer" }), true);
assert.equal(isTestTraffic({ userAgent: "Mozilla/5.0 Chrome-Lighthouse" }), true);
assert.equal(isTestTraffic({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" }), false);
assert.equal(isTestTraffic({ address: "4657 Silent Knoll Dr, Fallbrook, CA 92028" }), true);
assert.equal(isTestTraffic({ address: "4657 silent knoll drive fallbrook ca" }), true);
assert.equal(isTestTraffic({ address: "123 Main Street, Fallbrook, CA" }), false);
assert.equal(isTestTraffic({ storedTest: true }), true);
assert.equal(isPreviewHost("https://www.thehomefront.ai"), false);
assert.equal(isAutomationUserAgent("Mozilla/5.0"), false);
assert.equal(isSilentKnollTestAddress("4657 Silent Knoll Dr Fallbrook"), true);
assert.equal(normalizeTestAddress("4657 Silent Knoll Drive, Fallbrook").includes("silent knoll dr"), true);

console.log("testTraffic tests passed");
