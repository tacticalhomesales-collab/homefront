import ContactTrackingReady from "@/components/ContactTrackingReady";
import MarketingPage from "@/components/site/MarketingPage";
import SuccessNext from "@/components/site/SuccessNext";

export default function PartnerCompletePage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Signup complete</h1>
				<div className="mt-4">
					<SuccessNext message="Thank you for joining the HomeFront Partner Program." offer="general" />
				</div>
			</main>
		</MarketingPage>
	);
}
