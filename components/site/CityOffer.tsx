import Link from "next/link";
import ContactTiles from "@/components/site/ContactTiles";
import TrustStrip from "@/components/site/TrustStrip";

/** Closing ask for city guides that are not Google Ads landings. */
export default function CityOffer({ city }: { city: string }) {
	return (
		<section className="mt-10 border-t border-[rgba(20,35,58,0.14)] pt-8" aria-labelledby="city-offer-heading">
			<h2 id="city-offer-heading" className="text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">
				A next step in {city}
			</h2>
			<p className="mt-3 text-[15px] leading-relaxed text-[#3e5166]">
				Text us for a list of homes for sale in {city}. Selling there? Ask for a free home value report and a local agent will follow up after reviewing nearby sales. This page does not show a live listing feed, and it does not show a price.
			</p>
			<ContactTiles offer="buyer" />
			<Link
				href="/consultation?offer=seller"
				className="mt-3 flex min-h-[52px] items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] px-4 text-center text-base font-bold text-[#14233a]"
			>
				Request a free home value report
			</Link>
			<TrustStrip />
		</section>
	);
}
