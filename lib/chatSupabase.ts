import { supabaseAdmin } from "@/lib/supabaseServer";
import type { ChatMessageRow, ChatStore, Conversation, InboxRow } from "@/lib/chatStore";

function rowConversation(record: Conversation): Conversation {
	return record;
}

export function supabaseChatStore(): ChatStore {
	return {
		async createConversation(conversation, message) {
			const { error } = await supabaseAdmin.from("chat_conversations").insert(conversation);
			if (error) throw new Error("chat_store");
			const inserted = await supabaseAdmin.from("chat_messages").insert(message);
			if (inserted.error) throw new Error("chat_store");
		},
		async getConversation(id) {
			const { data, error } = await supabaseAdmin.from("chat_conversations").select("*").eq("id", id).maybeSingle();
			if (error) throw new Error("chat_store");
			return data ? rowConversation(data as Conversation) : null;
		},
		async addMessage(message) {
			const inserted = await supabaseAdmin.from("chat_messages").insert(message);
			if (inserted.error) throw new Error("chat_store");
			const updated = await supabaseAdmin
				.from("chat_conversations")
				.update({ last_message_at: message.created_at })
				.eq("id", message.conversation_id);
			if (updated.error) throw new Error("chat_store");
		},
		async listMessages(conversationId, since) {
			let query = supabaseAdmin
				.from("chat_messages")
				.select("id, conversation_id, sender, body, created_at")
				.eq("conversation_id", conversationId)
				.order("created_at", { ascending: true })
				.limit(200);
			if (since) query = query.gte("created_at", since);
			const { data, error } = await query;
			if (error) throw new Error("chat_store");
			return (data ?? []) as ChatMessageRow[];
		},
		async updateContact(id, name, contact) {
			const { error } = await supabaseAdmin
				.from("chat_conversations")
				.update({ visitor_name: name, visitor_contact: contact })
				.eq("id", id);
			if (error) throw new Error("chat_store");
		},
		async listRecent(limit) {
			const { data, error } = await supabaseAdmin
				.from("chat_conversations")
				.select("*")
				.order("last_message_at", { ascending: false, nullsFirst: false })
				.limit(limit);
			if (error) throw new Error("chat_store");
			const conversations = (data ?? []) as Conversation[];
			const rows: InboxRow[] = [];
			for (const conversation of conversations) {
				const { data: message, error: messageError } = await supabaseAdmin
					.from("chat_messages")
					.select("body")
					.eq("conversation_id", conversation.id)
					.order("created_at", { ascending: false })
					.limit(1)
					.maybeSingle();
				if (messageError) throw new Error("chat_store");
				rows.push({ ...conversation, preview: message?.body ? String(message.body).slice(0, 120) : null });
			}
			return rows;
		},
	};
}
