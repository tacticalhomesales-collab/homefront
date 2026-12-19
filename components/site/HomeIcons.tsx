import type { ReactNode } from "react";

type IconProps = { className?: string };

export function IconBadge({ children }: { children: ReactNode }) {
	return <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#1f3554] text-[#38bdf8]">{children}</span>;
}

export function KeyHomeIcon({ className = "h-5 w-5" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M4 11.5 12 5l8 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M7 10.8V19h10v-8.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<circle cx="15.2" cy="14.2" r="1.5" stroke="currentColor" strokeWidth="1.6" />
			<path d="M16.6 14.2H20v1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
		</svg>
	);
}

export function TrendIcon({ className = "h-5 w-5" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M4 16.5 9.2 11l3.3 3.2L20 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
			<path d="M14.5 7.5H20V13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

export function ChartIcon({ className = "h-5 w-5" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M5 19V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path d="M12 19V5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path d="M19 19v-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
		</svg>
	);
}

export function PinIcon({ className = "h-3.5 w-3.5" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			<circle cx="12" cy="11" r="2.1" stroke="currentColor" strokeWidth="1.8" />
		</svg>
	);
}

export function CheckIcon({ className = "h-4 w-4" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M5 12.5 9.2 17 19 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}
