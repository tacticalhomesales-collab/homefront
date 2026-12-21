import type { ReactNode } from "react";

type IconProps = { className?: string };

export function IconBadge({ children, tone = "blue" }: { children: ReactNode; tone?: "blue" | "gold" | "amber" }) {
	const toneClass =
		tone === "amber"
			? "border border-[rgba(251,191,36,0.45)] bg-[rgba(251,191,36,0.16)] text-[#fbbf24]"
			: tone === "gold"
				? "bg-[#1f3554] text-[#e4c37a] ring-1 ring-[#e4c37a]/35"
				: "bg-[#1f3554] text-[#38bdf8]";
	return <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${toneClass}`}>{children}</span>;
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

export function BriefIcon({ className = "h-5 w-5" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M7 4.5h10v15H7z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			<path d="M10 8.5h4M10 12h4M10 15.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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

export function DollarIcon({ className = "h-5 w-5" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M12 3.4v17.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path
				d="M15.7 7.3c-.8-1.2-2.1-1.8-3.7-1.8-2.3 0-3.9 1.2-3.9 3.1 0 1.8 1.4 2.6 4 3.2 2.6.6 4.1 1.5 4.1 3.4 0 2-1.8 3.3-4.2 3.3-1.9 0-3.4-.8-4.2-2.1"
				stroke="currentColor"
				strokeWidth="1.8"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function ChatBubbleIcon({ className = "h-4 w-4" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path
				d="M5.2 5.5h13.6A1.7 1.7 0 0 1 20.5 7.2v7.1a1.7 1.7 0 0 1-1.7 1.7h-6.1L8 20.2v-4.2H5.2A1.7 1.7 0 0 1 3.5 14.3V7.2A1.7 1.7 0 0 1 5.2 5.5Z"
				stroke="currentColor"
				strokeWidth="1.8"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function PhoneHandsetIcon({ className = "h-4 w-4" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path
				d="M7.4 3.8h2.2c.4 0 .8.3.9.7l.9 2.7c.1.4 0 .8-.3 1.1L9.7 9.6a12.2 12.2 0 0 0 4.7 4.7l1.3-1.4c.3-.3.7-.4 1.1-.3l2.7.9c.4.1.7.5.7.9v2.2c0 .8-.6 1.5-1.4 1.6A15.6 15.6 0 0 1 4.2 5.2c.1-.8.8-1.4 1.6-1.4Z"
				stroke="currentColor"
				strokeWidth="1.8"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function ShieldStarIcon({ className = "h-5 w-5" }: IconProps) {
	return (
		<svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path
				d="M12 3.2 19.2 6v5.4c0 4.5-2.9 7.7-7.2 9.4-4.3-1.7-7.2-4.9-7.2-9.4V6L12 3.2Z"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinejoin="round"
			/>
			<path
				d="m12 8.1.9 1.9 2.1.3-1.5 1.5.4 2.1L12 13l-1.9.9.4-2.1-1.5-1.5 2.1-.3.9-1.9Z"
				fill="currentColor"
			/>
		</svg>
	);
}

const FLAG_STAR =
	"M0-1 .225-.309 .951-.309 .363.118 .588.809 0 .382-.588.809-.363.118-.951-.309-.225-.309Z";

function flagStars() {
	const stars: { x: number; y: number }[] = [];
	for (let row = 0; row < 9; row += 1) {
		const count = row % 2 === 0 ? 6 : 5;
		const x0 = row % 2 === 0 ? 120.2 : 125.4;
		for (let col = 0; col < count; col += 1) {
			stars.push({ x: x0 + col * 10.4, y: 5.4 + row * 5.15 });
		}
	}
	return stars;
}

/** Low-contrast flag used only as a savings-card watermark. Canton sits on the right so the stars stay visible. */
export function FlagWatermark() {
	const stripe = 100 / 13;
	return (
		<svg
			className="hf-flag-watermark pointer-events-none absolute top-0 right-0 h-full w-[min(68%,480px)]"
			viewBox="0 0 190 100"
			preserveAspectRatio="xMaxYMin slice"
			aria-hidden="true"
		>
			{Array.from({ length: 13 }, (_, index) => (
				<rect key={index} x="0" y={index * stripe} width="190" height={stripe + 0.2} fill={index % 2 === 0 ? "#b22234" : "#f4f1ea"} />
			))}
			<rect x="114" y="0" width="76" height={stripe * 7} fill="#1b3a6b" />
			{flagStars().map((star) => (
				<path key={`${star.x}-${star.y}`} d={FLAG_STAR} fill="#f4f1ea" transform={`translate(${star.x} ${star.y}) scale(1.7)`} />
			))}
		</svg>
	);
}
