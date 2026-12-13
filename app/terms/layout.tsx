import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "Terms of use | HomeFront Realty Group",
	description: "Terms for using the HomeFront Realty Group website and asking the team about buying or selling a home.",
	path: "/terms",
});

export default function TermsLayout({ children }: { children: ReactNode }) {
	return children;
}
