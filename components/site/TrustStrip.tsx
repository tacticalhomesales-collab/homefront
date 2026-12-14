const FACTS = [
	"Marine veteran-led",
	"Rated 5.0 on Google",
	"DRE #02044387",
	"Local North County team",
] as const;

/** Team facts already used on the site. Boxes stay one line and the same height. */
export default function TrustStrip({ className = "mt-4" }: { className?: string }) {
	return (
		<ul className={`grid grid-cols-2 items-stretch gap-2 ${className}`} aria-label="About this team">
			{FACTS.map((fact) => (
				<li
					key={fact}
					className="flex min-h-11 items-center justify-center whitespace-nowrap rounded-2xl bg-[#f3f6fa] px-1.5 text-center text-[12px] font-semibold leading-none text-[#14233a]"
				>
					{fact}
				</li>
			))}
		</ul>
	);
}
