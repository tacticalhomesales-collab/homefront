import ContactTiles from "./ContactTiles";
import SellerLeadForm from "./SellerLeadForm";
import SiteHeader from "./SiteHeader";

/** Seller ads page. No form. The text draft is the shared seller SMS. */
export default function SellerTextLanding() {
	return (
		<div className="min-h-screen bg-white text-[#14233a]" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<SiteHeader locked />
			<main className="mx-auto max-w-lg px-4 pb-8 pt-4">
				<h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1f6fa8]">Get a free report on your North County home’s value</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					HomeFront will text you a comparative market analysis with recent nearby sales and an estimated selling range for your home.
				</p>
				<p className="mt-3 text-sm text-[#3e5166]">Your report is free. Some agents charge $100–$200 for a CMA.</p>
				<ContactTiles offer="seller" />
				<SellerLeadForm />
				<picture className="mt-6 block">
					<source srcSet="/photos/team-four-1080.webp" type="image/webp" />
					<img
						src="/photos/team-four-1080.jpg"
						alt="The four members of the HomeFront real estate team"
						width={1080}
						height={810}
						decoding="async"
						className="h-auto w-full rounded-[18px]"
					/>
				</picture>
			</main>
			<footer className="px-4 pb-8 text-center text-xs leading-relaxed text-[#3e5166]">
				Kienan Wubs, DRE #02044387, Stemmerman Realty Group
			</footer>
		</div>
	);
}
