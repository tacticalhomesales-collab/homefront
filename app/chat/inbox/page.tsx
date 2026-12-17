import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adminTokenFor } from "@/lib/chatCore";
import { readInbox } from "@/lib/chatHandlers";
import { getChatStore } from "@/lib/chatStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "Chat inbox",
	robots: { index: false, follow: false },
};

export default async function ChatInboxPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
	const { k } = await searchParams;
	const key = process.env.CHAT_INBOX_KEY?.trim();
	if (!k || !key) notFound();
	const rows = await readInbox(await getChatStore(), k, key);
	if (!rows) notFound();
	return (
		<main className="mx-auto min-h-dvh max-w-lg px-4 py-4" style={{ fontFamily: '"Source Sans 3", "Segoe UI", sans-serif' }}>
			<p className="text-xs font-bold tracking-wide text-[#1f6fa8] uppercase">HomeFront chat</p>
			<h1 className="mt-1 text-2xl font-bold">Inbox</h1>
			{rows.length === 0 ? <p className="mt-6 text-[#3e5166]">No chats yet.</p> : null}
			<ul className="mt-4 grid gap-3">
				{rows.map((row) => (
					<li key={row.id} className="rounded-2xl border border-[rgba(20,35,58,0.1)] bg-white p-4">
						<div className="flex items-center gap-2">
							<p className="text-base font-bold">{row.visitor_name || "Visitor"}</p>
							{row.is_test ? <span className="rounded-full bg-[#f3d48a] px-2 py-0.5 text-xs font-bold">TEST</span> : null}
						</div>
						<p className="mt-1 text-sm break-all text-[#3e5166]">{row.visitor_contact || "No phone or email yet"}</p>
						{row.preview ? <p className="mt-2 text-sm text-[#14233a]">{row.preview}</p> : null}
						<Link
							href={`/chat/reply/${row.id}?k=${encodeURIComponent(adminTokenFor(row.id, key))}`}
							className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-[#1f6fa8] text-sm font-bold text-white"
						>
							Open
						</Link>
					</li>
				))}
			</ul>
		</main>
	);
}
