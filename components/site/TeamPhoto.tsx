/** 800px is the phone file. 1080px covers a wide screen. Same 4:3 frame, so the box does not shift. */
export default function TeamPhoto({ className = "mt-6 block" }: { className?: string }) {
	return (
		<picture className={className}>
			<source
				srcSet="/photos/team-four-800.webp 800w, /photos/team-four-1080.webp 1080w"
				sizes="(min-width: 512px) 480px, calc(100vw - 32px)"
				type="image/webp"
			/>
			<img
				src="/photos/team-four-800.jpg"
				srcSet="/photos/team-four-800.jpg 800w, /photos/team-four-1080.jpg 1080w"
				sizes="(min-width: 512px) 480px, calc(100vw - 32px)"
				alt="The four members of the HomeFront real estate team"
				width={800}
				height={600}
				fetchPriority="high"
				decoding="async"
				className="h-auto w-full rounded-[18px]"
			/>
		</picture>
	);
}
