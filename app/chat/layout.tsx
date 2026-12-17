import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Chat",
	robots: { index: false, follow: false },
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
	return <div className="min-h-dvh bg-white text-[#14233a]">{children}</div>;
}
