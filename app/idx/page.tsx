import type { Metadata } from "next";
import IdxSearchPage from "@/components/idx/IdxSearchPage";
import { pageMeta } from "@/lib/pageMeta";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = pageMeta({
	title: "Home Search | HomeFront Realty Group",
	description: "Search homes for sale in Fallbrook, Temecula, Oceanside, Bonsall, Vista, and North San Diego County with HomeFront Realty Group.",
	path: "/idx",
});

export default async function IdxPage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	await searchParams;
	return <IdxSearchPage />;
}
