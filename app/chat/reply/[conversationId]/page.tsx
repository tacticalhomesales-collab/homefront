import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ChatReplyDesk from "@/components/ChatReplyDesk";
import { readReply } from "@/lib/chatHandlers";
import { getChatStore } from "@/lib/chatStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "Chat reply",
	robots: { index: false, follow: false },
};

export default async function ChatReplyPage({
	params,
	searchParams,
}: {
	params: Promise<{ conversationId: string }>;
	searchParams: Promise<{ k?: string }>;
}) {
	const { conversationId } = await params;
	const { k } = await searchParams;
	const key = process.env.CHAT_INBOX_KEY?.trim();
	if (!k || !key) notFound();
	const view = await readReply(await getChatStore(), conversationId, k, key);
	if (!view) notFound();
	return (
		<ChatReplyDesk
			conversationId={view.conversation.id}
			token={k}
			visitorName={view.conversation.visitor_name}
			visitorContact={view.conversation.visitor_contact}
			isTest={view.conversation.is_test}
			initialMessages={view.messages.map((message) => ({
				id: message.id,
				sender: message.sender,
				body: message.body,
				created_at: message.created_at,
			}))}
		/>
	);
}
