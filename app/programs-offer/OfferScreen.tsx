"use client";

import { useRouter, useSearchParams } from "next/navigation";
import ContactTiles from "@/components/site/ContactTiles";
import LightFlow from "@/components/site/LightFlow";

export default function ProgramsOfferPage() {
	const router = useRouter();
	const sp = useSearchParams();

	const navigateWithFallback = (path: string) => {
		const q = new URLSearchParams();
		for (const [k, v] of sp.entries()) q.set(k, v);
		const qs = q.toString();
		const url = qs ? `${path}?${qs}` : path;

		setTimeout(() => {
			try {
				router.push(url);
			} finally {
				setTimeout(() => {
					if (typeof window !== "undefined" && !window.location.pathname.startsWith(path)) {
						window.location.assign(url);
					}
				}, 250);
			}
		}, 120);
	};

	const handleYes = () => {
		navigateWithFallback("/programs-check");
	};

	const handleNo = () => {
		navigateWithFallback("/contact");
	};

	// If this page is reached without a Buy mission, skip it and go to contact.
	const mission = (sp.get("mission") || "").toLowerCase();
	if (typeof window !== "undefined" && mission !== "buy") {
		const q = new URLSearchParams();
		for (const [k, v] of sp.entries()) q.set(k, v);
		const qs = q.toString();
		const url = qs ? `/contact?${qs}` : "/contact";
		// Use replace to avoid keeping this page in history.
		router.replace(url);
		return null;
	}

	return (
		<LightFlow>
			<ContactTiles offer="general" className="mb-4 mt-0" />
			<div className="w-full max-w-md relative mx-auto text-left px-4 pt-4 pb-10">
				<h1 className="text-[28px] font-bold text-[#1f6fa8] text-center">
					Unlock hidden programs?
				</h1>
				<p className="mt-3 text-base text-[#3e5166] text-center">
					Would you like HomeFront.AI to cross-search for potential grants, benefits,
					and local incentives that might not be obvious from your basic profile?
				</p>
				<p className="mt-2 text-sm text-[#3e5166] text-center">
					This is optional and runs a quick program scan using your answers so far.
				</p>

				<div className="mt-6 flex flex-col gap-2">
					<button
						type="button"
						onClick={handleYes}
						className="flex min-h-14 w-full items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white"
					>
						Yes, run a programs scan
					</button>
					<button
						type="button"
						onClick={handleNo}
						className="flex min-h-14 w-full items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white text-base font-bold text-[#14233a]"
					>
						No thanks, continue
					</button>
				</div>

				<p className="mt-4 text-xs text-[#3e5166] text-center">
					Not affiliated with any government agency.
				</p>
			</div>
		</LightFlow>
	);
}
