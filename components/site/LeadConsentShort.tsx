export const LEAD_FULL_TERMS_LINK = "Full terms below";

export function leadConsentShortText(buttonLabel: string, about: string): string {
	return `By tapping ${buttonLabel}, you agree HomeFront Realty Group may call or text you about ${about}.`;
}

export default function LeadConsentShort({
	id,
	buttonLabel,
	about,
	termsId,
}: {
	id: string;
	buttonLabel: string;
	about: string;
	termsId: string;
}) {
	return (
		<p id={id} data-hf-consent="" className="mt-1.5 text-center text-[11px] leading-[14px] text-slate-400">
			{leadConsentShortText(buttonLabel, about)}{" "}
			<a href={`#${termsId}`} className="text-[#38bdf8] underline underline-offset-2">
				{LEAD_FULL_TERMS_LINK}
			</a>
		</p>
	);
}
