import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import MarketingPage from "@/components/site/MarketingPage";

const LINKS = [
	{ href: "/sell", label: "Sell" },
	{ href: "/buying", label: "Buy" },
	{ href: "/areas", label: "Areas" },
	{ href: "/military-va", label: "Military / VA" },
] as const;

export default function NotFound() {
	return (
		<MarketingPage>
			<ContactTrackingReady />
			<main className="mx-auto max-w-3xl px-4 py-16 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">That page is not here</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					The link may be old. Text or call, or pick a page below.
				</p>
				<ul className="mt-6 grid grid-cols-2 gap-2">
					{LINKS.map((item) => (
						<li key={item.href}>
							<Link href={item.href} className="flex min-h-[52px] items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] px-4 font-bold text-[#14233a]">
								{item.label}
							</Link>
						</li>
					))}
				</ul>
				<ContactTiles offer="general" />
				<p className="mt-4 text-center text-sm font-bold">
					<Link href="/" className="text-[#1f6fa8] underline underline-offset-2">
						Back to home
					</Link>
				</p>
			</main>
		</MarketingPage>
	);
}
