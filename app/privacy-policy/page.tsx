import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";

export default function PrivacyPolicyPage() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">Privacy Policy</h1>
				<ContactTiles offer="general" />
				<div className="mt-8">
					<p className="mb-6 text-[#3e5166]">
						<strong>Effective Date:</strong> January 1, 2025
					</p>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">1. Information We Collect</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We collect information that you provide directly to us, including:
						</p>
						<ul className="mb-4 list-inside list-disc space-y-2 leading-relaxed text-[#3e5166]">
							<li>Name, phone number, and email address</li>
							<li>Military or first responder affiliation details (if applicable)</li>
							<li>Real estate preferences and location information</li>
							<li>Financing status and preferences</li>
							<li>Any additional notes or information you choose to provide</li>
						</ul>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">2. How We Use Your Information</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We use the information we collect to:
						</p>
						<ul className="mb-4 list-inside list-disc space-y-2 leading-relaxed text-[#3e5166]">
							<li>Match you with qualified real estate professionals</li>
							<li>Communicate with you about your real estate needs</li>
							<li>Improve our services and user experience</li>
							<li>Comply with legal obligations</li>
						</ul>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">3. Information Sharing</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We may share your information with:
						</p>
						<ul className="mb-4 list-inside list-disc space-y-2 leading-relaxed text-[#3e5166]">
							<li>Real estate professionals in our network who can assist with your needs</li>
							<li>Service providers who help us operate our platform</li>
							<li>Legal authorities when required by law</li>
						</ul>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We do not sell your personal information to third parties.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">4. Data Security</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We implement reasonable security measures to protect your personal information from
							unauthorized access, disclosure, or destruction. However, no internet transmission is
							completely secure, and we cannot guarantee absolute security.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">5. Your Rights</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							You have the right to:
						</p>
						<ul className="mb-4 list-inside list-disc space-y-2 leading-relaxed text-[#3e5166]">
							<li>Access the personal information we hold about you</li>
							<li>Request corrections to your personal information</li>
							<li>Request deletion of your personal information</li>
							<li>Opt out of marketing communications</li>
						</ul>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">6. Cookies and Tracking</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We may use cookies and similar tracking technologies to improve your experience
							on our platform. You can control cookie preferences through your browser settings.
						</p>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We use the Meta Pixel, which sets cookies so we can measure visits and show our ads to people who have visited our site on Facebook and Instagram. You can manage ad preferences in your Facebook and Instagram settings.
						</p>
						<p className="mb-4 leading-relaxed text-[#3e5166]">This site uses Tawk.to for live chat.</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">7. Children&apos;s Privacy</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							Our services are not intended for individuals under the age of 18. We do not
							knowingly collect personal information from children.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">8. Changes to This Policy</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							We may update this Privacy Policy from time to time. We will notify you of any
							material changes by posting the new policy on our website.
						</p>
					</section>

					<section className="mb-8">
						<h2 className="mb-4 text-2xl font-bold text-[#14233a]">9. Contact Us</h2>
						<p className="mb-4 leading-relaxed text-[#3e5166]">
							If you have questions about this Privacy Policy, please contact us at{" "}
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
