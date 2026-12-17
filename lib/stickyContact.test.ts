import { strict as assert } from "node:assert";
import { formControlIsFocused, resolveStickyOffer, stickyContactVisible } from "./stickyContact";

const phone = { inputFocused: false, viewportWidth: 390, viewportHeight: 844 };

assert.equal(stickyContactVisible({ ...phone, buttons: [{ top: 400, bottom: 456 }] }), false);
assert.equal(stickyContactVisible({ ...phone, buttons: [{ top: 20, bottom: 76 }] }), false);
assert.equal(stickyContactVisible({ ...phone, buttons: [{ top: -20, bottom: 36 }] }), false);
assert.equal(stickyContactVisible({ ...phone, buttons: [{ top: 800, bottom: 856 }] }), false);
assert.equal(stickyContactVisible({ ...phone, buttons: [{ top: -180, bottom: -8 }] }), true);
assert.equal(stickyContactVisible({ ...phone, buttons: [{ top: 860, bottom: 916 }] }), true);
assert.equal(
	stickyContactVisible({
		...phone,
		buttons: [
			{ top: -180, bottom: -8 },
			{ top: 200, bottom: 256 },
		],
	}),
	false,
);
assert.equal(stickyContactVisible({ ...phone, buttons: [{ top: -180, bottom: -8 }], inputFocused: true }), false);
assert.equal(
	stickyContactVisible({ buttons: [{ top: -180, bottom: -8 }], inputFocused: false, viewportWidth: 768, viewportHeight: 800 }),
	false,
);
assert.equal(
	stickyContactVisible({ buttons: [{ top: -180, bottom: -8 }], inputFocused: false, viewportWidth: 1024, viewportHeight: 800 }),
	false,
);
assert.equal(stickyContactVisible({ ...phone, buttons: [] }), false);
assert.equal(
	stickyContactVisible({ ...phone, buttons: [{ top: -180, bottom: -8 }], regions: [{ top: 200, bottom: 520 }] }),
	false,
);
assert.equal(
	stickyContactVisible({ ...phone, buttons: [{ top: -180, bottom: -8 }], regions: [{ top: 900, bottom: 1400 }] }),
	true,
);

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
