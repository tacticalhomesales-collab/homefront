import Link from "next/link";
import type { ReactNode } from "react";

const LINK = /\[([^\]]+)\]\((\/[^)\s]+)\)/g;

/** Renders plain blog copy, turning [label](/path) into in-site links. */
export default function BlogRichText({ text }: { text: string }) {
	const nodes: ReactNode[] = [];
	let lastIndex = 0;
	for (const match of text.matchAll(LINK)) {
		const index = match.index ?? 0;
		if (index > lastIndex) nodes.push(text.slice(lastIndex, index));
		nodes.push(
			<Link key={`${match[2]}-${index}`} href={match[2]} className="font-semibold text-[#38bdf8] underline underline-offset-2">
				{match[1]}
			</Link>,
		);
		lastIndex = index + match[0].length;
	}
	if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
	return <>{nodes}</>;
}
