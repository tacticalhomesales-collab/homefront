import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
	robots: { index: false, follow: true },
};

export default function ContactPage() {
	return <ContactForm />;
}
