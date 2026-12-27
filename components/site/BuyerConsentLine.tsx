export const BUYER_CONSENT_LINE = "By tapping, you agree we may call or text you.";
export const BUYER_CONSENT_TERMS = "Terms";

export default function BuyerConsentLine({ id, termsId }: { id: string; termsId: string }) {
	return (
		<p id={id} data-hf-consent="" className="mt-1 text-center text-[10px] leading-[13px] text-slate-500">
			{BUYER_CONSENT_LINE}{" "}
			<a href={`#${termsId}`} className="text-slate-400 underline underline-offset-2">
				{BUYER_CONSENT_TERMS}
			</a>
		</p>
	);
}
