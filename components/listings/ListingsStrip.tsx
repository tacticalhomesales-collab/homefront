"use client";

import { useMemo, useState } from "react";
import { onTextUsClick } from "@/lib/contactTap";
import {
	LISTING_ASK_LABEL,
	LISTING_ASK_NOTE,
	LISTING_BROKERAGE,
	LISTING_CITIES,
	LISTING_MLS_DISCLAIMER,
	LISTINGS_SECTION_TITLE,
	SAMPLE_LISTINGS_BADGE,
	filterListings,
	listingAskDraft,
	listingSourceLine,
	type ListingCardData,
	type ListingCityFilter,
	type ListingsProvider,
} from "@/lib/listingsSample";
import { smsHref } from "@/lib/smsLink";

const FILTERS: ListingCityFilter[] = ["All", ...LISTING_CITIES];

function HousePlaceholder() {
	return (
		<div
			className="relative flex h-[88px] items-center justify-center overflow-hidden rounded-[12px]"
			style={{ background: "linear-gradient(135deg, #1d4e89 0%, #172840 55%, #0f1b2d 100%)" }}
			aria-hidden="true"
		>
			<svg viewBox="0 0 24 24" className="h-10 w-10 text-[#38bdf8]" fill="none">
				<path d="M4 11.5 12 5l8 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M7 10.8V19h10v-8.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
			<span className="absolute left-2 top-2 rounded-full bg-[#fbbf24] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#101c2e]">
				SAMPLE
			</span>
		</div>
	);
}

function ListingCard({ listing }: { listing: ListingCardData }) {
	const draft = listingAskDraft(listing);
	return (
		<article className="w-[78%] shrink-0 snap-start rounded-[16px] border border-[#2b4568] bg-[#172840] p-2.5 text-white sm:w-[240px]">
			<HousePlaceholder />
			<p className="mt-2 text-[15px] font-bold leading-tight text-[#fbbf24]">{listing.priceLabel}</p>
			<p className="mt-0.5 text-[12px] leading-snug text-white/90">
				{listing.bedsLabel} · {listing.bathsLabel} · {listing.sqftLabel}
			</p>
			<p className="text-[12px] font-bold leading-snug text-white">{listing.addressLabel}</p>
			<p className="text-[12px] leading-snug text-white/80">{listing.city}, CA</p>
			<p className="mt-1 text-[11px] leading-snug text-white/75">
				Listed by {listing.listedByFirm} / {listing.listedByAgent}, {listing.listedByPhone}
			</p>
			<a
				href={smsHref(draft)}
				data-hf-listing-ask=""
				onClick={(event) => onTextUsClick(draft, event)}
				className="mt-2 flex min-h-11 items-center justify-center rounded-full bg-[#38bdf8] px-3 text-[13px] font-bold text-[#101c2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
			>
				{LISTING_ASK_LABEL}
			</a>
			<p className="mt-1 text-center text-[11px] leading-snug text-white/70">{LISTING_ASK_NOTE}</p>
		</article>
	);
}

export default function ListingsStrip({ provider }: { provider: ListingsProvider }) {
	const [city, setCity] = useState<ListingCityFilter>("All");
	const listings = useMemo(() => filterListings(provider.listings, city), [provider.listings, city]);

	return (
		<section
			className="mb-2"
			aria-labelledby="buyer-homes-for-sale"
			data-listings-provider={provider.kind}
			data-idx-slot="buyer-homes"
		>
			<p className="rounded-[12px] bg-[#fbbf24] px-2.5 py-1.5 text-center text-[12px] font-bold leading-snug tracking-wide text-[#101c2e]">
				{SAMPLE_LISTINGS_BADGE}
			</p>
			<h2 id="buyer-homes-for-sale" className="mt-2 text-[20px] font-bold leading-tight text-white">
				{LISTINGS_SECTION_TITLE}
			</h2>
			<p className="mt-0.5 text-[12px] leading-snug text-white/75">Fallbrook, Bonsall, and Oceanside, CA</p>
			<div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5" role="tablist" aria-label="Filter sample homes by city">
				{FILTERS.map((filter) => {
					const selected = city === filter;
					return (
						<button
							key={filter}
							type="button"
							role="tab"
							aria-selected={selected}
							onClick={() => setCity(filter)}
							className={`min-h-9 shrink-0 rounded-full border px-3 text-[12px] font-bold ${
								selected
									? "border-[#38bdf8] bg-[#38bdf8] text-[#101c2e]"
									: "border-[#2b4568] bg-[#172840] text-white"
							}`}
						>
							{filter}
						</button>
					);
				})}
			</div>
			<div
				className="mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				data-listings-carousel=""
			>
				{listings.map((listing) => (
					<ListingCard key={listing.id} listing={listing} />
				))}
			</div>
			<footer className="mt-1.5 text-white/70" style={{ fontSize: "7pt", lineHeight: 1.35 }}>
				<p>{listingSourceLine(provider.updatedLabel)}</p>
				<p>{LISTING_BROKERAGE}</p>
				<p>{LISTING_MLS_DISCLAIMER}</p>
			</footer>
		</section>
	);
}
