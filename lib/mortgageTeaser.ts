/** Set NEXT_PUBLIC_MORTGAGE_TEASER to "0" or "off" to hide the line. */
export const MORTGAGE_TEASER_LINE = "Mortgage services coming in 2027";
export const MORTGAGE_NMLS_SUFFIX = " · Kienan Wubs, NMLS #2903501";

export function mortgageTeaserText(showNmls: boolean, flag = process.env.NEXT_PUBLIC_MORTGAGE_TEASER): string | null {
	if (flag === "0" || flag === "off") return null;
	return showNmls ? `${MORTGAGE_TEASER_LINE}${MORTGAGE_NMLS_SUFFIX}` : MORTGAGE_TEASER_LINE;
}
