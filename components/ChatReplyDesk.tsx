"use client";

import { useEffect, useRef, useState } from "react";
import { contactActions } from "@/lib/chatContact";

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
	const links = contactActions(contact);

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
						const byId = new Map(current.map((message) => [message.id, message]));
						for (const message of payload.messages ?? []) byId.set(message.id, message);
						return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
					});
				}
			} catch {
				// The next poll retries.
			}
		};
		void tick();
		const timer = window.setInterval(() => void tick(), 3000);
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
			setMessages((current) => [...current, payload.message as Message]);
			setDraft("");
		} catch {
			setError("We couldn't send that.");
		} finally {
			setSending(false);
		}
	}

	return (
		<main className="mx-auto flex min-h-dvh max-w-lg flex-col px-4 py-4" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<p className="text-xs font-bold tracking-wide text-[#1f6fa8] uppercase">HomeFront chat</p>
			<h1 className="mt-1 text-2xl font-bold text-[#14233a]">Reply</h1>
			{isTest ? <p className="mt-2 inline-flex w-fit rounded-full bg-[#f3d48a] px-2 py-1 text-xs font-bold text-[#14233a]">TEST</p> : null}
			<div className="mt-4 rounded-2xl border border-[rgba(20,35,58,0.1)] bg-[#f7f9fb] p-4">
				<p className="text-sm text-[#3e5166]">Name</p>
				<p className="text-lg font-bold text-[#14233a]">{name || "No name yet"}</p>
				<p className="mt-3 text-sm text-[#3e5166]">Phone or email</p>
				<p className="text-lg font-bold break-all text-[#14233a]">{contact || "No phone or email yet"}</p>
				<div className="mt-4 grid grid-cols-2 gap-2">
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
			</div>
			<div className="mt-4 flex flex-1 flex-col gap-2" data-hf-reply-thread="">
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
			<form onSubmit={(event) => void send(event)} className="mt-4 grid gap-2 pb-[env(safe-area-inset-bottom)]">
				<label className="text-sm font-bold text-[#14233a]" htmlFor="hf-reply-draft">
					Your reply
				</label>
				<textarea
					id="hf-reply-draft"
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					rows={5}
					maxLength={2000}
					className="min-h-32 w-full rounded-2xl border border-[rgba(20,35,58,0.16)] px-3 py-3 text-base text-[#14233a]"
				/>
				<button
					type="submit"
					disabled={sending || !draft.trim()}
					className="flex min-h-12 items-center justify-center rounded-full bg-[#1f6fa8] text-base font-bold text-white disabled:opacity-60"
				>
					{sending ? "Sending…" : "Send"}
				</button>
				{error ? (
					<p role="alert" className="text-sm text-[#14233a]">
						{error}
					</p>
				) : null}
			</form>
		</main>
	);
}
