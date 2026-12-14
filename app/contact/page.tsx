import type { Metadata } from "next";
import { Suspense } from "react";
import FlowShell from "@/components/site/FlowShell";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
	robots: { index: false, follow: true },
};

export default function ContactPage() {
	return (
		<Suspense fallback={<FlowShell />}>
			<ContactForm />
		</Suspense>
	);
}
