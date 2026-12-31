"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { isPublicChatPath } from "@/lib/chatPill";

/**
 * The Need help? launcher is plain HTML so it paints with the page.
 * The click handler and the panel load after the first paint.
 */
export default function ChatPillStatic() {
	const pathname = usePathname() || "/";
	if (!isPublicChatPath(pathname)) return null;

	return (
		<>
			<button
				id="hf-chat-pill"
				type="button"
				data-hf-chat-pill=""
				aria-label="Need help?"
				className="hf-chat-pill fixed z-[45] inline-flex items-center text-sm font-bold leading-none text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
			>
				<span className="hf-chat-label">Need help?</span>
				<span className="hf-chat-photo">
					<Image
						src="/photos/team-kienan.jpg"
						alt=""
						width={60}
						height={60}
						sizes="60px"
						quality={60}
						loading="lazy"
						priority={false}
					/>
					<span className="hf-chat-unread" aria-hidden="true" />
				</span>
			</button>
			<script
				dangerouslySetInnerHTML={{
					__html: `(function(){try{var path=location.pathname;var quiet=path==="/admin"||path.indexOf("/admin/")===0||path==="/partner"||path.indexOf("/partner/")===0||path==="/chat"||path.indexOf("/chat/")===0||path==="/report"||path.indexOf("/report/")===0||path==="/r"||path.indexOf("/r/")===0||path==="/market-analysis"||path.indexOf("/market-analysis/")===0||/^\\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path);var pill=document.getElementById("hf-chat-pill");if(!pill)return;if(quiet){pill.remove();return;}pill.addEventListener("click",function(){window.__hfChatWanted=1;pill.setAttribute("aria-busy","true");window.dispatchEvent(new Event("hf-chat-open"));});}catch(e){}})();`,
				}}
			/>
		</>
	);
}
