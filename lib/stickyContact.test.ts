import { strict as assert } from "node:assert";
import { formControlIsFocused, resolveStickyOffer, stickyContactVisible } from "./stickyContact";

const phone = { inputFocused: false, viewportWidth: 390 };

assert.equal(stickyContactVisible({ ...phone, targetTop: 400, targetBottom: 520 }), false);
assert.equal(stickyContactVisible({ ...phone, targetTop: 20, targetBottom: 140 }), false);
assert.equal(stickyContactVisible({ ...phone, targetTop: -80, targetBottom: 12 }), false);
assert.equal(stickyContactVisible({ ...phone, targetTop: -180, targetBottom: -8 }), true);
assert.equal(stickyContactVisible({ ...phone, targetTop: -180, targetBottom: -8, inputFocused: true }), false);
assert.equal(stickyContactVisible({ targetTop: -180, targetBottom: -8, inputFocused: false, viewportWidth: 768 }), false);
assert.equal(stickyContactVisible({ targetTop: -180, targetBottom: -8, inputFocused: false, viewportWidth: 1024 }), false);
assert.equal(stickyContactVisible({ ...phone, targetTop: null, targetBottom: null }), false);

assert.equal(resolveStickyOffer("seller"), "seller");
assert.equal(resolveStickyOffer("buyer"), "buyer");
assert.equal(resolveStickyOffer("general"), "general");
assert.equal(resolveStickyOffer("pcs"), "general");
assert.equal(resolveStickyOffer(null), "general");

assert.equal(formControlIsFocused("INPUT", "text"), true);
assert.equal(formControlIsFocused("INPUT", "tel"), true);
assert.equal(formControlIsFocused("INPUT", "checkbox"), true);
assert.equal(formControlIsFocused("TEXTAREA", null), true);
assert.equal(formControlIsFocused("SELECT", null), true);
assert.equal(formControlIsFocused("INPUT", "submit"), false);
assert.equal(formControlIsFocused("INPUT", "hidden"), false);
assert.equal(formControlIsFocused("BUTTON", null), false);
assert.equal(formControlIsFocused("A", null), false);

console.log("stickyContact tests passed");
