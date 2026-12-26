import Link from "next/link";
import type { ReactNode } from "react";

const LINK = /\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]+)\)/g;

/** Renders plain blog copy, turning [label](/path) and [label](https://...) into links. */
export default function BlogRichText({ text }: { text: string }) {
	const nodes: ReactNode[] = [];
	let lastIndex = 0;
	for (const match of text.matchAll(LINK)) {
		const index = match.index ?? 0;
		const href = match[2];
		if (index > lastIndex) nodes.push(text.slice(lastIndex, index));
		if (href.startsWith("https://")) {
			nodes.push(
				<a
					key={`${href}-${index}`}
					href={href}
					className="font-semibold text-[#38bdf8] underline underline-offset-2"
					rel="noopener noreferrer"
					target="_blank"
				>
					{match[1]}
				</a>,
			);
		} else {
			nodes.push(
				<Link key={`${href}-${index}`} href={href} className="font-semibold text-[#38bdf8] underline underline-offset-2">
					{match[1]}
				</Link>,
			);
		}
		lastIndex = index + match[0].length;
	}
	if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
	return <>{nodes}</>;
}
