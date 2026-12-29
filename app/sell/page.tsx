import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import SellLanding from "@/components/site/SellLanding";
import { HOME_VALUE_AB_COOKIE, resolveHomeValueAbVariant } from "@/lib/homeValueAb";
import { pageMeta } from "@/lib/pageMeta";
import { SELL_META_DESCRIPTION, SELL_PAGE_TITLE } from "@/lib/sellPage";
import { sellerPageHeadline } from "@/lib/sellerLanding";
import { visitorLocationFromHeaders } from "@/lib/visitorLocation";

export const metadata: Metadata = pageMeta({
	title: SELL_PAGE_TITLE,
	description: SELL_META_DESCRIPTION,
	path: "/sell",
});

export default async function SellPage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const params = await searchParams;
	const visitor = visitorLocationFromHeaders(await headers(), params);
	const variant = resolveHomeValueAbVariant({
		override: params.hf_hv_ab,
		cookie: (await cookies()).get(HOME_VALUE_AB_COOKIE)?.value,
	});
	return (
		<>
			<ContactTrackingReady />
			<SellLanding headline={sellerPageHeadline(params.utm_term, params.kw)} visitor={visitor} variant={variant} />
		</>
	);
}
