export const HOMEFRONT_FACEBOOK_HREF = "https://www.facebook.com/profile.php?id=61597363115204";

function FacebookIcon() {
	return (
		<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="currentColor">
			<path d="M14.5 8.5V6.8c0-.7.5-1.3 1.2-1.3H17V3h-2.1C12.4 3 11 4.5 11 6.6v1.9H9v2.7h2V21h3.5v-9.8h2.3l.4-2.7h-2.7Z" />
		</svg>
	);
}

export default function FooterSocial({ className = "" }: { className?: string }) {
	return (
		<p className={`mt-3 flex items-center justify-center ${className}`}>
			<a
				href={HOMEFRONT_FACEBOOK_HREF}
				aria-label="HomeFront on Facebook"
				rel="noopener"
				target="_blank"
				className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
			>
				<FacebookIcon />
			</a>
		</p>
	);
}
