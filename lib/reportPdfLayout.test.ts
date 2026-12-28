import { strict as assert } from "node:assert";
import { pdfOutputScale, pdfPageCanvasSize, pdfPageCssSize } from "./reportPdfLayout";

assert.equal(pdfOutputScale(1), 1);
assert.equal(pdfOutputScale(2), 2);
assert.equal(pdfOutputScale(3), 2);
assert.equal(pdfOutputScale(0), 1);

const letter = pdfPageCssSize(750, 612, 792);
assert.equal(letter.cssWidth, 750);
assert.equal(letter.cssHeight, 971);

const desktop = pdfPageCanvasSize({
	cssWidth: 750,
	pageWidth: 612,
	pageHeight: 792,
	devicePixelRatio: 1,
});
assert.equal(desktop.cssWidth, 750);
assert.equal(desktop.canvasWidth, 750);
assert.equal(desktop.canvasHeight, desktop.cssHeight);
assert.equal(desktop.outputScale, 1);

const retina = pdfPageCanvasSize({
	cssWidth: 340,
	pageWidth: 612,
	pageHeight: 792,
	devicePixelRatio: 2,
});
assert.equal(retina.cssWidth, 340);
assert.equal(retina.canvasWidth, 680);
assert.equal(retina.canvasHeight, retina.cssHeight * 2);
assert.equal(retina.outputScale, 2);
assert.equal(retina.cssWidth === 320, false);

console.log("reportPdfLayout tests passed");
