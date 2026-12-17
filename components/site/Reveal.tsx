"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Slide a block in once. With JavaScript off, or reduced motion, children stay put. */
export default function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const node = ref.current;
		if (!node) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		if (!("IntersectionObserver" in window)) return;
		node.classList.add("hf-reveal");
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				node.classList.add("hf-reveal-in");
				observer.disconnect();
			},
			{ rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	return (
		<div ref={ref} className={className}>
			{children}
		</div>
	);
}
