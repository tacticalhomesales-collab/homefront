"use client";

import { useEffect, useRef, useState } from "react";
import { contactActions } from "@/lib/chatContact";
import { CHAT_THREAD_POLL_MS } from "@/lib/chatPrompt";

type Message = { id: string; sender: "visitor" | "agent"; body: string; created_at: string };

type ChatReplyDeskProps = {
	conversationId: string;
	token: string;
	visitorName: string | null;
	visitorContact: string | null;
	isTest: boolean;
	initialMessages: Message[];
};

export default function ChatReplyDesk({ conversationId, token, visitorName, visitorContact, isTest, initialMessages }: ChatReplyDeskProps) {
	const [messages, setMessages] = useState(initialMessages);
	const messagesRef = useRef(initialMessages);
	messagesRef.current = messages;
	const [name, setName] = useState(visitorName);
	const [contact, setContact] = useState(visitorContact);
	const [draft, setDraft] = useState("");
	const [sending, setSending] = useState(false);
	const [error, setError] = useState("");
	const pageRef = useRef<HTMLElement>(null);
	const threadRef = useRef<HTMLDivElement>(null);
	const stickRef = useRef(true);
	const links = contactActions(contact);

	useEffect(() => {
		const page = pageRef.current;
		if (!page) return;
		const fit = () => {
			const viewport = window.visualViewport;
			if (!viewport) return;
			page.style.top = `${viewport.offsetTop}px`;
			page.style.height = `${viewport.height}px`;
			const thread = threadRef.current;
			if (thread && stickRef.current) thread.scrollTop = thread.scrollHeight;
		};
		fit();
		const viewport = window.visualViewport;
		viewport?.addEventListener("resize", fit);
		viewport?.addEventListener("scroll", fit);
		return () => {
			viewport?.removeEventListener("resize", fit);
			viewport?.removeEventListener("scroll", fit);
		};
	}, []);

	useEffect(() => {
		const thread = threadRef.current;
		if (!thread || !stickRef.current) return;
		thread.scrollTop = thread.scrollHeight;
	}, [messages]);

	useEffect(() => {
		let alive = true;
		const tick = async () => {
			const since = messagesRef.current.at(-1)?.created_at;
			const params = new URLSearchParams({ conversationId, k: token });
			if (since) params.set("since", since);
			try {
				const response = await fetch(`/api/chat/reply?${params.toString()}`, { cache: "no-store" });
				const payload = (await response.json().catch(() => null)) as {
					ok?: boolean;
					visitorName?: string | null;
					visitorContact?: string | null;
					messages?: Message[];
				} | null;
				if (!alive || !response.ok || !payload?.ok) return;
				setName(payload.visitorName ?? null);
				setContact(payload.visitorContact ?? null);
				if (payload.messages?.length) {
					setMessages((current) => {
						const incoming = payload.messages ?? [];
						if (incoming.every((message) => current.some((item) => item.id === message.id && item.body === message.body))) return current;
						const byId = new Map(current.map((message) => [message.id, message]));
						for (const message of incoming) byId.set(message.id, message);
						return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
					});
				}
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
	}, [conversationId, token]);

	async function send(event: React.FormEvent) {
		event.preventDefault();
		if (!draft.trim() || sending) return;
		setSending(true);
		setError("");
		try {
			const response = await fetch("/api/chat/reply", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ conversationId, k: token, body: draft }),
			});
			const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; message?: Message } | null;
			if (!response.ok || !payload?.ok || !payload.message) {
				setError(payload?.error || "We couldn't send that.");
				return;
			}
			stickRef.current = true;
			setMessages((current) => [...current, payload.message as Message]);
			setDraft("");
		} catch {
			setError("We couldn't send that.");
		} finally {
			setSending(false);
		}
	}

	return (
		<main
			ref={pageRef}
			className="fixed inset-x-0 top-0 mx-auto flex h-dvh w-full max-w-lg flex-col bg-white"
			style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}
			data-hf-reply-page=""
		>
			<header className="max-h-[42%] shrink overflow-y-auto border-b border-[rgba(20,35,58,0.08)] px-4 py-3">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-bold tracking-wide text-[#1f6fa8] uppercase">HomeFront chat</p>
						<h1 className="text-xl font-bold text-[#14233a]">Reply</h1>
					</div>
					{isTest ? <p className="rounded-full bg-[#f3d48a] px-2 py-1 text-xs font-bold text-[#14233a]">TEST</p> : null}
				</div>
				<p className="mt-3 text-sm text-[#3e5166]">Name</p>
				<p className="text-base font-bold text-[#14233a]">{name || "No name yet"}</p>
				<p className="mt-2 text-sm text-[#3e5166]">Phone or email</p>
				<p className="text-base font-bold break-all text-[#14233a]">{contact || "No phone or email yet"}</p>
				{links.tel || links.sms || links.mail ? (
					<div className="mt-3 grid grid-cols-2 gap-2">
						{links.tel ? (
							<a href={links.tel} className="flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">
								Call
							</a>
						) : null}
						{links.sms ? (
							<a href={links.sms} className="flex min-h-12 items-center justify-center rounded-full border border-[rgba(20,35,58,0.16)] bg-white text-base font-bold text-[#14233a]">
								Text
							</a>
						) : null}
						{links.mail ? (
							<a href={links.mail} className="col-span-2 flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white">
								Email
							</a>
						) : null}
					</div>
				) : null}
			</header>
			<div
				ref={threadRef}
				className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 py-3"
				data-hf-reply-thread=""
				aria-live="polite"
				onScroll={() => {
					const node = threadRef.current;
					if (!node) return;
					stickRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 80;
				}}
			>
				{messages.map((message) => (
					<p
						key={message.id}
						className={
							message.sender === "visitor"
								? "ml-auto max-w-[85%] rounded-2xl bg-[#1f6fa8] px-3 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap text-white"
								: "mr-auto max-w-[85%] rounded-2xl bg-[#eef1f4] px-3 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap text-[#14233a]"
						}
					>
						{message.body}
					</p>
				))}
			</div>
			<form
				onSubmit={(event) => void send(event)}
				className="shrink-0 border-t border-[rgba(20,35,58,0.08)] bg-white px-4 pt-3"
				style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom))" }}
			>
				<label className="text-sm font-bold text-[#14233a]" htmlFor="hf-reply-draft">
					Your reply
				</label>
				<textarea
					id="hf-reply-draft"
					name="message"
					autoComplete="off"
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					rows={4}
					maxLength={2000}
					className="mt-1 min-h-28 w-full rounded-2xl border border-[rgba(20,35,58,0.16)] px-3 py-3 text-base text-[#14233a]"
				/>
				<button
					type="submit"
					disabled={sending || !draft.trim()}
					className="mt-2 flex min-h-14 w-full items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white disabled:opacity-60"
				>
					{sending ? "Sending…" : "Send"}
				</button>
				{error ? (
					<p role="alert" className="mt-2 text-sm text-[#14233a]">
						{error}
					</p>
				) : null}
			</form>
		</main>
	);
}
