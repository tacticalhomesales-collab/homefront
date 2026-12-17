import { FOUNDER_CREDENTIALS } from "@/lib/founderCredentials";

/** Quiet credential line. Used only on the homepage bio and the /about team card. */
export default function FounderCredentials() {
	return (
		<p className="mt-2 text-[13px] font-medium leading-relaxed text-[#3e5166]">
			{FOUNDER_CREDENTIALS.map((item, index) => (
				<span key={item}>
					{index > 0 ? <span aria-hidden="true"> · </span> : null}
					{item}
				</span>
			))}
		</p>
	);
}
