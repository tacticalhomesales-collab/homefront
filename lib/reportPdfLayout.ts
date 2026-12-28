/** CSS and canvas backing-store sizes for a report PDF page. */

export function pdfOutputScale(devicePixelRatio: number): number {
	const ratio = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
	return Math.min(ratio, 2);
}

export function pdfPageCssSize(
	cssWidth: number,
	pageWidth: number,
	pageHeight: number,
): { cssWidth: number; cssHeight: number } {
	const width = Math.max(1, Math.floor(cssWidth));
	const safePageWidth = pageWidth > 0 ? pageWidth : 1;
	const safePageHeight = pageHeight > 0 ? pageHeight : 1;
	return {
		cssWidth: width,
		cssHeight: Math.max(1, Math.round(width * (safePageHeight / safePageWidth))),
	};
}

export function pdfPageCanvasSize(input: {
	cssWidth: number;
	pageWidth: number;
	pageHeight: number;
	devicePixelRatio: number;
}): {
	cssWidth: number;
	cssHeight: number;
	canvasWidth: number;
	canvasHeight: number;
	outputScale: number;
	scale: number;
} {
	const outputScale = pdfOutputScale(input.devicePixelRatio);
	const css = pdfPageCssSize(input.cssWidth, input.pageWidth, input.pageHeight);
	const safePageWidth = input.pageWidth > 0 ? input.pageWidth : 1;
	return {
		...css,
		canvasWidth: Math.max(1, Math.floor(css.cssWidth * outputScale)),
		canvasHeight: Math.max(1, Math.floor(css.cssHeight * outputScale)),
		outputScale,
		scale: (css.cssWidth / safePageWidth) * outputScale,
	};
}
