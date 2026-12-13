import { strict as assert } from "node:assert";
import { ANDROID_PACKAGE_FALLBACK, appStoreUrl, isIphoneSafari, isPhoneUserAgent, playStoreUrl, resolveAndroidPackage, resolveIosAppStoreId } from "./appBar";

assert.equal(resolveAndroidPackage(undefined), null);
assert.equal(resolveAndroidPackage(""), null);
assert.equal(resolveAndroidPackage("on"), ANDROID_PACKAGE_FALLBACK);
assert.equal(resolveAndroidPackage(ANDROID_PACKAGE_FALLBACK), ANDROID_PACKAGE_FALLBACK);
assert.equal(resolveAndroidPackage("maybe"), null);
assert.equal(playStoreUrl("ai.thehomefront.app"), "https://play.google.com/store/apps/details?id=ai.thehomefront.app&referrer=utm_source%3Dthehomefront.ai");
assert.equal(resolveIosAppStoreId("123456789"), "123456789");
assert.equal(resolveIosAppStoreId("abc"), null);
assert.equal(appStoreUrl("123456789"), "https://apps.apple.com/app/id123456789");
assert.equal(isPhoneUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), true);
assert.equal(isPhoneUserAgent("Mozilla/5.0 (Windows NT 10.0)"), false);
assert.equal(isIphoneSafari("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"), true);
assert.equal(isIphoneSafari("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.0.0 Mobile/15E148 Safari/604.1"), false);

console.log("appBar tests passed");
