import Link from "next/link";
import { PRIVACY_POLICY_HREF, PRIVACY_POLICY_LABEL, tcpaClickToAgreeText } from "@/lib/tcpaDisclosure";

export default function TcpaDisclosure({
	id,
	buttonLabel,
	tone = "navy",
}: {
	id: string;
	buttonLabel: string;
	tone?: "navy" | "light";
}) {
	const text = tcpaClickToAgreeText(buttonLabel);
	const body = text.endsWith(PRIVACY_POLICY_LABEL) ? text.slice(0, -PRIVACY_POLICY_LABEL.length) : `${text} `;
	const muted = tone === "light" ? "text-[#5c6b7c]" : "text-slate-400";
	const link = tone === "light" ? "text-[#1d6fa5] underline underline-offset-2" : "text-[#38bdf8] underline underline-offset-2";
	return (
		<p id={id} data-hf-consent="" className={`mt-1.5 text-center text-[12px] leading-[16px] ${muted}`}>
			{body}
			<Link href={PRIVACY_POLICY_HREF} className={link}>
				{PRIVACY_POLICY_LABEL}
			</Link>
		</p>
	);
}
