import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
	title: "Privacy policy | HomeFront Realty Group",
	description: "How HomeFront Realty Group handles the information you share when you ask about buying or selling a home.",
	path: "/privacy-policy",
});

export default function PrivacyLayout({ children }: { children: ReactNode }) {
	return children;
}
