"use client";

import { IHF_QUICK_SEARCH_WIDGET_SCRIPT } from "@/lib/ihfKestrel";
import IdxEmbed from "./IdxEmbed";

/** Exact iHomefinder Quick Search widget from the account. */
export default function QuickSearchWidget({ className }: { className?: string }) {
	return (
		<IdxEmbed
			code={IHF_QUICK_SEARCH_WIDGET_SCRIPT}
			className={className ?? "hf-idx-embed hf-idx-quick-search mt-4 w-full"}
			quickSearch
		/>
	);
}
