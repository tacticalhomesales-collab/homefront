/** 1080px team photo from main. Same 4:3 frame, so the box does not shift. */
export default function TeamPhoto({ className = "mt-6 block" }: { className?: string }) {
	return (
		<picture className={className} data-hf-chat-obstacle="">
			<source srcSet="/photos/team-four-1080.webp" type="image/webp" />
			<img
				src="/photos/team-four-1080.jpg"
				alt="The four members of the HomeFront real estate team"
				width={1080}
				height={810}
				fetchPriority="high"
				decoding="async"
				className="h-auto w-full rounded-[18px]"
			/>
		</picture>
	);
}
