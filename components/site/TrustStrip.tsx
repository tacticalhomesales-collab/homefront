const FACTS = [
	"Retired Marine Gunnery Sergeant-led",
	"Licensed CA general contractor",
	"DRE #02044387",
	"Local North County team",
] as const;

/** Credentials already published on the site. No review counts or sales claims. */
export default function TrustStrip({ className = "mt-4" }: { className?: string }) {
	return (
		<ul className={`grid grid-cols-2 gap-2 ${className}`} aria-label="About this team">
			{FACTS.map((fact) => (
				<li key={fact} className="rounded-2xl bg-[#f3f6fa] px-3 py-2 text-[12px] font-semibold leading-snug text-[#14233a]">
					{fact}
				</li>
			))}
		</ul>
	);
}
