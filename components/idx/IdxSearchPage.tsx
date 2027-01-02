import ContactTrackingReady from "@/components/ContactTrackingReady";
import HomesForSaleFallback from "@/components/idx/HomesForSaleFallback";
import IdxEmbed from "@/components/idx/IdxEmbed";
import SdmlsDisclaimer from "@/components/idx/SdmlsDisclaimer";
import MarketingPage from "@/components/site/MarketingPage";
import NavyPageClass from "@/components/site/NavyPageClass";
import { homeDisplay } from "@/components/site/homeFont";
import { IHF_PAGE_EMBED_SCRIPT } from "@/lib/ihfKestrel";

export default function IdxSearchPage({
	heading,
	subtitle,
	fallbackHref,
}: {
	heading?: string;
	subtitle?: string;
	fallbackHref?: string;
}) {
	return (
		<MarketingPage surface="navy">
			<NavyPageClass />
			<ContactTrackingReady />
			{fallbackHref ? <HomesForSaleFallback href={fallbackHref} /> : null}
			<main className="hf-idx-page hf-navy-site bg-[#101c2e] text-white">
				{heading ? (
					<section className="mx-auto max-w-6xl px-4 pt-8 pb-5 md:px-8 md:pt-12 md:pb-6">
						<h1 className={`${homeDisplay.className} text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-white md:text-[40px]`}>
							{heading}
						</h1>
						{subtitle ? <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#cbd5e1] md:text-lg">{subtitle}</p> : null}
					</section>
				) : null}
				<div className="hf-idx-embed w-full px-0 pb-8">
					<IdxEmbed code={IHF_PAGE_EMBED_SCRIPT} className="min-h-[70vh] w-full" />
				</div>
				<div className="mx-auto max-w-6xl px-4 pb-8 md:px-8">
					<SdmlsDisclaimer />
				</div>
			</main>
		</MarketingPage>
	);
}
