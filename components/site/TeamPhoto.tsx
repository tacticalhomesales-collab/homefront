/** Full-resolution 1728×1296 team photo. Same 4:3 frame, so the box does not shift. */
export default function TeamPhoto({ className = "mt-6 block" }: { className?: string }) {
	return (
		<picture className={className}>
			<source srcSet="/photos/team-four.webp" type="image/webp" />
			<img
				src="/photos/team-four.jpg"
				alt="The four members of the HomeFront real estate team"
				width={1728}
				height={1296}
				fetchPriority="high"
				decoding="async"
				className="h-auto w-full rounded-[18px]"
			/>
		</picture>
	);
}
