import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";

export default function TermsPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Terms of Service</h1>
				<ContactTiles offer="general" />
				<div className="mt-8">
					<p className="mb-6 text-[#3e5166]">
						<strong>Effective Date:</strong> January 1, 2025
					</p>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">1. Acceptance of Terms</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							By accessing or using HomeFront&apos;s services, you agree to be bound by these Terms of Service.
							If you do not agree to these terms, please do not use our services.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">2. Services Provided</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							HomeFront provides real estate brokerage services through HomeFront Realty Group, brokered by Stemmerman Realty Group, for military service members, veterans, first responders, and their families.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">3. User Responsibilities</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							You agree to provide accurate and complete information when using our services.
							You are responsible for maintaining the confidentiality of any account information.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">4. Contact and Communication</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							By providing your contact information, you consent to receive communications from HomeFront
							and our partner real estate professionals regarding your real estate needs. You may opt out
							of communications at any time.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">5. No Government Affiliation</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							HomeFront is not affiliated with, endorsed by, or sponsored by any government agency,
							including the Department of Defense, Department of Veterans Affairs, or any military branch.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">6. Limitation of Liability</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							HomeFront provides real estate brokerage services through HomeFront Realty Group, brokered by Stemmerman Realty Group. We are not responsible for the actions or services
							provided by other brokerages. All real estate transactions are between
							you and the real estate professional you choose to work with.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">7. Modifications to Terms</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							HomeFront reserves the right to modify these Terms of Service at any time. Continued use
							of our services after changes constitutes acceptance of the modified terms.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">8. Contact Information</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							For questions about these Terms of Service, please contact us at{" "}
							<a href="mailto:kienan@thehomefront.ai" className="font-semibold text-[#1f6fa8] underline">
								kienan@thehomefront.ai
							</a>
							.
						</p>
					</section>
				</div>

				<div className="mt-12 border-t border-[rgba(20,35,58,0.14)] pt-8">
					<ContactTiles offer="general" />
					<p className="mt-6 text-center text-xs text-[#3e5166]">
						© 2025 HomeFront. All rights reserved. Not affiliated with any government agency.
					</p>
				</div>
			</main>
		</MarketingPage>
	);
}
