export const SDMLS_RULE_1216S_PREFIX = "Based on information from the San Diego MLS as of ";
export const SDMLS_RULE_1216S_SUFFIX =
	". All data, including all measurements and calculations of area, is obtained from various sources and has not been, and will not be, verified by broker or MLS. All information should be independently reviewed and verified for accuracy. Properties may or may not be listed by the office/agent presenting the information.";

export const SDMLS_IDX_MINIMUM =
	"This information is deemed reliable but not guaranteed. You should rely on this information only to decide whether or not to further investigate a particular property. BEFORE MAKING ANY OTHER DECISION, YOU SHOULD PERSONALLY INVESTIGATE THE FACTS (e.g. square footage and lot size) with the assistance of an appropriate professional. You may use this information only to identify properties you may be interested in investigating further. All uses except for personal, non-commercial use in accordance with the foregoing purpose are prohibited. Redistribution or copying of this information, any photographs or video tours is strictly prohibited. This information is derived from the Internet Data Exchange (IDX) service provided by San Diego MLS. Displayed property listings may be held by a brokerage firm other than the broker and/or agent responsible for this display. The information and any photographs and video tours and the compilation from which they are derived is protected by copyright. Compilation © 2027 San Diego MLS.";

export function sdmlsDisclaimerDate(now = new Date()): string {
	return new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Los_Angeles",
		month: "short",
		day: "numeric",
		year: "numeric",
	}).format(now);
}

export function sdmlsRule1216s(date = sdmlsDisclaimerDate()): string {
	return `${SDMLS_RULE_1216S_PREFIX}${date}${SDMLS_RULE_1216S_SUFFIX}`;
}

/** SDMLS IDX disclaimer. Shown even while public IDX entry points stay hidden. */
export default function SdmlsDisclaimer() {
	const date = sdmlsDisclaimerDate();
	return (
		<aside
			className="mt-4 border-t border-[#2b4568] bg-[#101c2e] px-1 pt-3 text-left text-xs leading-relaxed text-[#9fb3c8]"
			data-sdmls-disclaimer=""
		>
			<p>{sdmlsRule1216s(date)}</p>
			<p className="mt-2">{SDMLS_IDX_MINIMUM}</p>
		</aside>
	);
}
