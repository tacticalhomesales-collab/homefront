import Link from "next/link";
import MarketingPage from "@/components/site/MarketingPage";

export default function NotFound() {
	return (
		<MarketingPage>
			<main className="mx-auto max-w-3xl px-4 py-16 md:px-8">
				<h1 className="text-[32px] font-bold tracking-tight text-[#1f6fa8]">That page is not here</h1>
				<p className="mt-3 text-base leading-relaxed text-[#3e5166]">
					The link may be old. Head home, or text us if you were looking for a home.
				</p>
				<Link href="/" className="mt-6 inline-flex min-h-[52px] items-center rounded-full bg-[#1f6fa8] px-6 font-bold text-white">
					Back to HomeFront
				</Link>
			</main>
		</MarketingPage>
	);
}
