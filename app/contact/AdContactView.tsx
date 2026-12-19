"use client";

import { Analytics } from "@vercel/analytics/react";
import Link from "next/link";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ContactTiles from "@/components/site/ContactTiles";
import NavyPageClass from "@/components/site/NavyPageClass";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { contactQueryKeys, type ContactQuery } from "@/lib/contactQuery";
import { smsOfferFromParams, type SmsOffer } from "@/lib/smsLink";

type ContactIntent = "buyer" | "seller" | "generic";

const contactCopy = {
	generic: {
		heading: "Talk or text a local Realtor",
		intro: "Buying or selling in North County? Text or call HomeFront's veteran-led team.",
	},
	buyer: {
		heading: "Talk or text a local buyer's agent",
		intro: "Tell us the area and what you want to see. A local agent follows up with homes that fit.",
	},
	seller: {
		heading: "What's my home worth?",
		intro: "A local agent can talk through recent nearby sales, the condition of the home, and a practical next step. HomeFront does not quote a result on this page.",
	},
};

export default function AdContactView({
	query,
	fixedIntent,
}: {
	query: ContactQuery;
	fixedIntent?: ContactIntent;
	priorityImage?: boolean;
	showServiceAreas?: boolean;
}) {
	const requested = query.intent || query.utm_content;
	const offerVariant = query.offer === "buyer" || query.offer === "seller" ? query.offer : undefined;
	const intent: ContactIntent = fixedIntent ?? (requested === "seller" || requested === "home_valuation" ? "seller" : requested === "buyer" ? "buyer" : offerVariant ?? "generic");
	const message = contactCopy[intent];
	const smsOffer: SmsOffer = smsOfferFromParams(query.offer, intent === "generic" ? undefined : intent);
	const formParams = new URLSearchParams();
	for (const key of contactQueryKeys) {
		const value = query[key];
		if (value) formParams.set(key, value);
	}
	if (intent === "buyer" || intent === "seller") formParams.set("offer", intent);
	const formHref = `/consultation?${formParams.toString()}`;
	return (
		<div className="relative min-h-screen bg-[#101c2e] text-white" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<NavyPageClass />
			<SiteHeader locked homeLink />
			<main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
				<ContactTrackingReady />
				<h1 className="text-[32px] font-bold tracking-tight text-white">{message.heading}</h1>
				<p className="mt-3 text-base leading-relaxed text-white/80">{message.intro}</p>
				<ContactTiles offer={smsOffer} className="mt-4" layout="row" onNavy />
				<Link href={formHref} className="mt-3 flex min-h-[52px] items-center justify-center rounded-full border border-[#2b4568] bg-[#172840] px-4 text-base font-bold text-white">
					Prefer a callback? Request a consultation
				</Link>
				<ul className="mt-6 grid gap-2 sm:grid-cols-2">
					<NavLink href="/buying" label="Buy" />
					<NavLink href="/sell" label="Sell" />
					<NavLink href="/areas" label="Areas" />
					<NavLink href="/team" label="Team" />
					<NavLink href="/military-va" label="Military / VA" />
				</ul>
			</main>
			<SiteFooter />
			<Analytics />
		</div>
	);
}

function NavLink({ href, label }: { href: string; label: string }) {
	return (
		<li>
			<Link href={href} className="flex min-h-11 items-center justify-center rounded-full border border-[#2b4568] bg-[#172840] px-4 text-sm font-bold text-white">
				{label}
			</Link>
		</li>
	);
}
