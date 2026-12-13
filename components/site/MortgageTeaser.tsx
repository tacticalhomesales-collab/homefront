"use client";

import { useSearchParams } from "next/navigation";
import { mortgageTeaserText } from "@/lib/mortgageTeaser";

export default function MortgageTeaser() {
	const text = mortgageTeaserText(useSearchParams().get("nmls") === "1");
	if (!text) return null;
	return <p className="mt-2 text-xs leading-snug text-[#3e5166]">{text}</p>;
}
