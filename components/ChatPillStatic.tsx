/**
 * The Ask a question pill is plain HTML so it paints with the page.
 * The click handler and the panel load after the first paint.
 */
export default function ChatPillStatic() {
	return (
		<>
			<button
				id="hf-chat-pill"
				type="button"
				data-hf-chat-pill=""
				aria-label="Ask a question"
				className="hf-chat-pill fixed right-4 z-[45] inline-flex h-11 items-center rounded-full bg-[#1f6fa8] text-sm font-bold leading-none text-white shadow-[0_6px_16px_rgba(20,35,58,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14233a]"
			>
				<span className="hf-chat-unread" aria-hidden="true" />
				<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="shrink-0">
					<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
				</svg>
				<span className="hf-chat-label">Ask a question</span>
			</button>
			<script
				dangerouslySetInnerHTML={{
					__html: `(function(){try{var path=location.pathname;var quiet=path==="/admin"||path.indexOf("/admin/")===0||path==="/partner"||path.indexOf("/partner/")===0||path==="/chat"||path.indexOf("/chat/")===0;var pill=document.getElementById("hf-chat-pill");if(!pill)return;if(quiet){pill.remove();return;}pill.addEventListener("click",function(){window.__hfChatWanted=1;pill.setAttribute("aria-busy","true");window.dispatchEvent(new Event("hf-chat-open"));});}catch(e){}})();`,
				}}
			/>
		</>
	);
}
