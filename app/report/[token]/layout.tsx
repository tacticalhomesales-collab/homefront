import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Your Market Analysis",
	description: "Your market analysis from HomeFront Realty Group.",
	robots: {
		index: false,
		follow: false,
		nocache: true,
		noarchive: true,
		googleBot: {
			index: false,
			follow: false,
			noimageindex: true,
			noarchive: true,
		},
	},
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
	return children;
}
