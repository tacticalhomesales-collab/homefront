import { Cormorant_Garamond, Inter } from "next/font/google";

/** Extra-bold Inter, self-hosted. The fallback is size-adjusted so a swap does not move layout. */
export const homeDisplay = Inter({
	weight: "800",
	subsets: ["latin"],
	display: "swap",
	adjustFontFallback: true,
	preload: true,
	fallback: ["Segoe UI", "sans-serif"],
});

/** Editorial serif for the luxury preview drafts. Not preloaded, so the default hero stays the LCP. */
export const luxurySerif = Cormorant_Garamond({
	weight: ["500", "600"],
	subsets: ["latin"],
	display: "swap",
	adjustFontFallback: true,
	preload: false,
	fallback: ["Palatino", "Georgia", "serif"],
});
