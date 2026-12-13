import Link from "next/link";
import CityPageFrame from "@/components/CityPageFrame";
import CityGuide from "@/components/site/CityGuide";
import CityOffer from "@/components/site/CityOffer";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ShowingRequest from "@/components/ShowingRequest";
import AreasWeServe from "@/components/AreasWeServe";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";

export default function ShortCityPage({
	headline,
	lede,
	path,
	selling,
	buying,
}: {
	headline: string;
	lede: string;
	path: string;
	selling: string;
	buying: string;
}) {
	const slug = path.split("/").pop() || "";
	const city = slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : "this area";
	return (
		<CityPageFrame headline={headline} lede={lede}>
			<ContactTrackingReady />
			<ShowingRequest pagePath={path} initialNeighborhood="" smsOffer="general" />
			<h2 className="mt-8 text-[26px] font-semibold tracking-[-0.02em] text-[#1f6fa8]">Buying and selling</h2>
			<ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed text-[#3e5166]">
				<li><span className="font-semibold text-[#14233a]">Selling.</span> {selling}</li>
				<li><span className="font-semibold text-[#14233a]">Buying.</span> {buying}</li>
			</ul>
			<p className="mt-4 text-sm">
				<Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
			</p>
			<CityGuide slug={slug} />
			<AreasWeServe tone="light" />
			<CityOffer city={city} />
			<ComplianceFooter tone="light" />
		</CityPageFrame>
	);
}
