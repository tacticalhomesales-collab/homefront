"use client";

import { usePathname } from "next/navigation";
import { isPublicChatPath } from "@/lib/chatPill";

/**
 * The Chat now pill is plain HTML so it paints with the page.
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
				aria-label="Chat now"
				className="hf-chat-pill fixed z-[45] inline-flex items-center rounded-full bg-[#1f6fa8] text-base font-bold leading-none text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
			>
				<span className="hf-chat-unread" aria-hidden="true" />
				<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="shrink-0">
					<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
				</svg>
				<span className="hf-chat-label">Chat now</span>
			</button>
			<script
				dangerouslySetInnerHTML={{
					__html: `(function(){try{var path=location.pathname;var quiet=path==="/admin"||path.indexOf("/admin/")===0||path==="/partner"||path.indexOf("/partner/")===0||path==="/chat"||path.indexOf("/chat/")===0||path==="/report"||path.indexOf("/report/")===0||path==="/r"||path.indexOf("/r/")===0||path==="/market-analysis"||path.indexOf("/market-analysis/")===0||/^\\/[0-9][a-z0-9-]*-[A-Za-z0-9_-]{8}$/.test(path);var pill=document.getElementById("hf-chat-pill");if(!pill)return;if(quiet){pill.remove();return;}pill.addEventListener("click",function(){window.__hfChatWanted=1;pill.setAttribute("aria-busy","true");window.dispatchEvent(new Event("hf-chat-open"));});}catch(e){}})();`,
				}}
			/>
		</>
	);
}
