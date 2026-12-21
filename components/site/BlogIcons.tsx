import type { BlogCardIcon } from "@/lib/blogPosts";

const PATHS: Record<BlogCardIcon, string> = {
	range: "M4 12h16M7 8v8M17 8v8",
	wallet: "M4 8h16v10H4zM4 8l2-3h12l2 3M15 13h3",
	shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
	calendar: "M5 6h14v14H5zM5 10h14M9 4v4M15 4v4",
	orders: "M7 4h10v16H7zM10 8h4M10 12h4M10 16h3",
	reserve: "M12 4v16M8 8h6a3 3 0 010 6H9a3 3 0 000 6h7",
	exit: "M10 5H6v14h4M13 12h7M17 8l4 4-4 4",
	home: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6",
	gate: "M5 20V8l7-4 7 4v12M9 20v-6h6v6",
};

export default function BlogIcon({ name, className = "h-5 w-5" }: { name: BlogCardIcon; className?: string }) {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path d={PATHS[name]} />
		</svg>
	);
}
