"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { planChatStartedEvents } from "@/lib/chatAnalytics";
import { readTestMode } from "@/lib/contactTracking";
import {
	CHAT_THREAD_POLL_MS,
	CONTACT_PROMPT_WAIT_MS,
	initialPromptState,
	normalizePrompt,
	onAgentReply,
	onContactSaved,
	onNoThanks,
	onTimeout,
	requestClose,
	unansweredVisitorMessage,
	type PromptState,
} from "@/lib/chatPrompt";
import { clearChatSession, readChatSession, writeChatSession, type ChatSession } from "@/lib/chatSession";

type Message = { id: string; sender: "visitor" | "agent"; body: string; created_at: string };

const CONSENT =
	"By sending, you agree HomeFront Realty Group may text, call or email you about homes. Msg & data rates may apply. Reply STOP anytime.";

type ChatPanelProps = {
	onClose: () => void;
	onSeen: (seenAt: string | null) => void;
};

export default function ChatPanel({ onClose, onSeen }: ChatPanelProps) {
	const [session, setSession] = useState<ChatSession | null>(null);
	const [messages, setMessages] = useState<Message[]>([]);
	const [prompt, setPrompt] = useState<PromptState>(initialPromptState());
	const [draft, setDraft] = useState("");
	const [name, setName] = useState("");
	const [contact, setContact] = useState("");
	const [error, setError] = useState("");
	const [contactError, setContactError] = useState("");
	const [sending, setSending] = useState(false);
	const [saving, setSaving] = useState(false);
	const panelRef = useRef<HTMLDivElement>(null);
	const logRef = useRef<HTMLDivElement>(null);
	const promptRef = useRef(prompt);
	const sessionRef = useRef(session);
	const messagesRef = useRef(messages);
	const shownAtRef = useRef(0);
	promptRef.current = prompt;
	sessionRef.current = session;
	messagesRef.current = messages;

	useEffect(() => {
		const existing = readChatSession();
		if (!existing) return;
		const nextPrompt = normalizePrompt(existing.prompt);
		setSession(existing);
		setPrompt(nextPrompt);
		sessionRef.current = existing;
		promptRef.current = nextPrompt;
	}, []);

	useEffect(() => {
		const panel = panelRef.current;
		if (!panel) return;
		const fit = () => {
			if (window.matchMedia("(min-width: 768px)").matches) {
				panel.style.top = "";
				panel.style.height = "";
				panel.style.bottom = "";
				panel.dataset.keyboard = "closed";
				return;
			}
			const viewport = window.visualViewport;
			if (!viewport) return;
			const keyboard = window.innerHeight - viewport.height - viewport.offsetTop;
			if (keyboard > 80) {
				panel.style.top = `${viewport.offsetTop}px`;
				panel.style.height = `${viewport.height}px`;
				panel.style.bottom = "auto";
				panel.dataset.keyboard = "open";
				return;
			}
			panel.style.top = "";
			panel.style.height = "";
			panel.style.bottom = "";
			panel.dataset.keyboard = "closed";
		};
		fit();
		const viewport = window.visualViewport;
		viewport?.addEventListener("resize", fit);
		viewport?.addEventListener("scroll", fit);
		window.addEventListener("resize", fit);
		const previous = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			viewport?.removeEventListener("resize", fit);
			viewport?.removeEventListener("scroll", fit);
			window.removeEventListener("resize", fit);
			document.body.style.overflow = previous;
		};
	}, []);

	useEffect(() => {
		if (!session) return;
		writeChatSession({ ...session, prompt });
	}, [session, prompt]);

	useEffect(() => {
		const pending = unansweredVisitorMessage(messages);
		if (!pending || prompt.contactSaved || prompt.visibleReason || prompt.shows >= 2) return;
		if (prompt.timeoutShownFor === pending.id) return;
		const elapsed = () => Date.now() - Date.parse(pending.created_at);
		const timer = window.setTimeout(() => {
			setPrompt((current) => {
				const next = onTimeout(current, { messageId: pending.id, elapsedMs: elapsed() });
				if (next.visibleReason === "timeout" && current.visibleReason !== "timeout") shownAtRef.current = Date.now();
				promptRef.current = next;
				return next;
			});
		}, Math.max(0, CONTACT_PROMPT_WAIT_MS - elapsed()));
		return () => window.clearTimeout(timer);
	}, [messages, prompt.contactSaved, prompt.shows, prompt.timeoutShownFor, prompt.visibleReason]);

	useEffect(() => {
		const latestAgent = [...messages].reverse().find((message) => message.sender === "agent");
		onSeen(latestAgent?.created_at ?? session?.seenAt ?? null);
	}, [messages, onSeen, session?.seenAt]);

	useEffect(() => {
		const node = logRef.current;
		if (!node) return;
		node.scrollTop = node.scrollHeight;
	}, [messages, prompt.visibleReason]);

	const closePanel = useCallback(() => {
		const previous = promptRef.current;
		const elapsed = previous.visibleReason ? Date.now() - shownAtRef.current : null;
		const result = requestClose(previous, Boolean(sessionRef.current), elapsed);
		if (result.state.visibleReason === "close" && previous.visibleReason !== "close") shownAtRef.current = Date.now();
		promptRef.current = result.state;
		setPrompt(result.state);
		if (result.close) onClose();
	}, [onClose]);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") closePanel();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [closePanel]);

	useEffect(() => {
		if (!sessionRef.current) return;
		let alive = true;
		const tick = async () => {
			const current = sessionRef.current;
			if (!current) return;
			const since = messagesRef.current.at(-1)?.created_at;
			const params = new URLSearchParams({ conversationId: current.conversationId, token: current.visitorToken });
			if (since) params.set("since", since);
			try {
				const response = await fetch(`/api/chat/messages?${params.toString()}`, { cache: "no-store" });
				const payload = (await response.json().catch(() => null)) as {
					ok?: boolean;
					contactSaved?: boolean;
					messages?: Message[];
				} | null;
				if (!alive) return;
				if (response.status === 401) {
					clearChatSession();
					setSession(null);
					sessionRef.current = null;
					return;
				}
				if (!response.ok || !payload?.ok || !payload.messages) return;
				if (payload.contactSaved) {
					setPrompt((current) => {
						const next = onContactSaved(current);
						promptRef.current = next;
						return next;
					});
				}
				if (payload.messages.some((message) => message.sender === "agent")) {
					setPrompt((current) => {
						const next = onAgentReply(current);
						promptRef.current = next;
						return next;
					});
				}
				setMessages((current) => mergeMessages(current, payload.messages ?? []));
			} catch {
				// The next poll retries.
			}
		};
		void tick();
		const timer = window.setInterval(() => void tick(), CHAT_THREAD_POLL_MS);
		return () => {
			alive = false;
			window.clearInterval(timer);
		};
	}, [session?.conversationId, session?.visitorToken]);

	async function send(event: React.FormEvent) {
		event.preventDefault();
		const text = draft;
		if (!text.trim() || sending) return;
		setSending(true);
		setError("");
		const test = readTestMode();
		try {
			if (!sessionRef.current) {
				const response = await fetch("/api/chat", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ body: text, pageUrl: window.location.href, hf_test: test ? "1" : undefined }),
				});
				const payload = (await response.json().catch(() => null)) as {
					ok?: boolean;
					error?: string;
					conversationId?: string;
					visitorToken?: string;
					message?: Message;
				} | null;
				if (!response.ok || !payload?.ok || !payload.conversationId || !payload.visitorToken || !payload.message) {
					throw new Error(payload?.error || "send");
				}
				const next: ChatSession = {
					conversationId: payload.conversationId,
					visitorToken: payload.visitorToken,
					seenAt: null,
					prompt: promptRef.current,
				};
				sessionRef.current = next;
				setSession(next);
				setMessages([payload.message]);
				setDraft("");
				void planChatStartedEvents();
			} else {
				const current = sessionRef.current;
				const response = await fetch("/api/chat/messages", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						conversationId: current.conversationId,
						visitorToken: current.visitorToken,
						body: text,
						pageUrl: window.location.href,
						hf_test: test ? "1" : undefined,
					}),
				});
				const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; message?: Message } | null;
				if (response.status === 401) {
					clearChatSession();
					setSession(null);
					sessionRef.current = null;
					setError("Send a new message to start again.");
					return;
				}
				if (!response.ok || !payload?.ok || !payload.message) throw new Error(payload?.error || "send");
				setMessages((existing) => mergeMessages(existing, [payload.message as Message]));
				setDraft("");
			}
		} catch {
			setError("We couldn't send that. Please try again.");
		} finally {
			setSending(false);
		}
	}

	async function saveContact(event: React.FormEvent) {
		event.preventDefault();
		const current = sessionRef.current;
		if (!current || saving) return;
		setSaving(true);
		setContactError("");
		try {
			const response = await fetch("/api/chat/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					conversationId: current.conversationId,
					visitorToken: current.visitorToken,
					name,
					contact,
				}),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
			if (!response.ok || !payload?.ok) {
				setContactError(payload?.error || "Enter a phone or email.");
				return;
			}
			const next = onContactSaved(promptRef.current);
			promptRef.current = next;
			setPrompt(next);
			setContact("");
			setName("");
		} catch {
			setContactError("We couldn't save that. Please try again.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<>
		<div className="hf-chat-backdrop" aria-hidden="true" onClick={closePanel} />
		<div
			ref={panelRef}
			className="hf-chat-panel"
			role="dialog"
			aria-modal="true"
			aria-labelledby="hf-chat-title"
			data-hf-chat-panel=""
			style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}
		>
			<header className="flex shrink-0 items-center justify-between bg-[#1f6fa8] px-4 text-white">
				<h2 id="hf-chat-title" className="text-base font-bold">
					HomeFront Realty Group
				</h2>
				<button
					type="button"
					aria-label="Close"
					className="inline-flex h-11 w-11 items-center justify-center text-2xl leading-none"
					onClick={closePanel}
				>
					×
				</button>
			</header>
			<div ref={logRef} className="hf-chat-log flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-3" aria-live="polite">
				{messages.map((message) => (
					<div key={message.id} className={message.sender === "visitor" ? "ml-auto max-w-[80%]" : "mr-auto max-w-[80%]"}>
						{message.sender === "agent" ? <p className="mb-1 text-[11px] font-bold text-[#3e5166]">HomeFront</p> : null}
						<p
							className={
								message.sender === "visitor"
									? "rounded-2xl bg-[#1f6fa8] px-3 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap text-white"
									: "rounded-2xl bg-[#eef1f4] px-3 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap text-[#14233a]"
							}
						>
							{message.body}
						</p>
					</div>
				))}
			</div>
			{prompt.visibleReason ? (
				<form onSubmit={(event) => void saveContact(event)} data-hf-chat-prompt="" className="shrink-0 border-t border-[rgba(20,35,58,0.08)] bg-[#f7f9fb] px-3 py-3">
					<p className="text-sm font-bold text-[#14233a]">In case we miss you, where can we reach you?</p>
					<label className="mt-3 block text-sm font-bold text-[#14233a]">
						Name, optional
						<input
							value={name}
							onChange={(event) => setName(event.target.value)}
							autoComplete="name"
							className="mt-1 w-full rounded-xl border border-[rgba(20,35,58,0.16)] bg-white px-3 py-3 text-base font-normal"
						/>
					</label>
					<label className="mt-3 block text-sm font-bold text-[#14233a]">
						Phone or email
						<input
							value={contact}
							onChange={(event) => setContact(event.target.value)}
							autoComplete="on"
							className="mt-1 w-full rounded-xl border border-[rgba(20,35,58,0.16)] bg-white px-3 py-3 text-base font-normal"
						/>
					</label>
					<p className="mt-3 text-[13px] leading-snug text-[#14233a]">{CONSENT}</p>
					<button
						type="submit"
						disabled={saving}
						className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full bg-[#1f6fa8] text-sm font-bold text-white disabled:opacity-60"
					>
						{saving ? "Saving…" : "Save"}
					</button>
					<button
						type="button"
						className="mt-1 flex min-h-11 w-full items-center justify-center text-sm font-bold text-[#1f6fa8]"
						onClick={() => {
							const next = onNoThanks(promptRef.current);
							promptRef.current = next;
							setPrompt(next);
						}}
					>
						No thanks
					</button>
					{contactError ? (
						<p role="alert" className="mt-1 text-sm text-[#14233a]">
							{contactError}
						</p>
					) : null}
				</form>
			) : null}
			<form onSubmit={(event) => void send(event)} className="hf-chat-composer flex shrink-0 items-end gap-2 border-t border-[rgba(20,35,58,0.08)] bg-white px-3 pt-3">
				<label className="sr-only" htmlFor="hf-chat-draft">
					Message
				</label>
				<textarea
					id="hf-chat-draft"
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && !event.shiftKey) {
							event.preventDefault();
							event.currentTarget.form?.requestSubmit();
						}
					}}
					rows={2}
					maxLength={2000}
					placeholder="Type a message"
					className="max-h-32 min-h-12 flex-1 resize-none rounded-xl border border-[rgba(20,35,58,0.16)] px-3 py-2 text-base text-[#14233a]"
				/>
				<button
					type="submit"
					disabled={sending || !draft.trim()}
					className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] px-4 text-sm font-bold text-white disabled:opacity-60"
				>
					{sending ? "Sending…" : "Send"}
				</button>
			</form>
			{error ? (
				<p role="alert" className="px-3 pb-2 text-sm text-[#14233a]">
					{error}
				</p>
			) : null}
		</div>
		</>
	);
}

function mergeMessages(current: Message[], incoming: Message[]): Message[] {
	const byId = new Map(current.map((message) => [message.id, message]));
	for (const message of incoming) byId.set(message.id, message);
	return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}
