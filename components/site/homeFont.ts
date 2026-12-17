import { Inter } from "next/font/google";

/** Extra-bold Inter, self-hosted. The fallback is size-adjusted so a swap does not move layout. */
export const homeDisplay = Inter({
	weight: "800",
	subsets: ["latin"],
	display: "swap",
	adjustFontFallback: true,
	preload: true,
	fallback: ["Segoe UI", "sans-serif"],
	variable: "--font-hf-display",
});
