import Link from "next/link";
import ContactTiles from "@/components/site/ContactTiles";
import TrustStrip from "@/components/site/TrustStrip";

/** Closing ask for city guides that are not Google Ads landings. */
export default function CityOffer({ city }: { city: string }) {
	return (
		<section className="mt-10 border-t border-[#2b4568] pt-8" aria-labelledby="city-offer-heading">
			<h2 id="city-offer-heading" className="text-[26px] font-semibold tracking-[-0.02em] text-white">
				A next step in {city}
			</h2>
			<p className="mt-3 text-[15px] leading-relaxed text-white/80">
				Text us for a list of homes for sale in {city}. Selling there? Ask for a home value report and a local agent will follow up after reviewing nearby sales.
			</p>
			<ContactTiles offer="buyer" layout="row" onNavy />
			<Link
				href="/consultation?offer=seller"
				className="mt-3 flex min-h-[52px] items-center justify-center rounded-full border border-[#2b4568] bg-[#172840] px-4 text-center text-base font-bold text-white"
			>
				Request a home value report
			</Link>
			<TrustStrip />
		</section>
	);
}
