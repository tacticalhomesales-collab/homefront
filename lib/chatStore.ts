import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import type { ChatAttribution, ChatSender } from "@/lib/chatCore";

export type Conversation = {
	id: string;
	created_at: string;
	visitor_name: string | null;
	visitor_contact: string | null;
	page_url: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	utm_content: string | null;
	utm_term: string | null;
	gclid: string | null;
	gbraid: string | null;
	wbraid: string | null;
	is_test: boolean;
	visitor_token_hash: string;
	admin_token_hash: string;
	last_message_at: string | null;
	status: string;
};

export type ChatMessageRow = {
	id: string;
	conversation_id: string;
	sender: ChatSender;
	body: string;
	created_at: string;
};

export type InboxRow = Conversation & { preview: string | null };

export interface ChatStore {
	createConversation(conversation: Conversation, message: ChatMessageRow): Promise<void>;
	getConversation(id: string): Promise<Conversation | null>;
	addMessage(message: ChatMessageRow): Promise<void>;
	listMessages(conversationId: string, since: string | null): Promise<ChatMessageRow[]>;
	updateContact(id: string, name: string | null, contact: string): Promise<void>;
	listRecent(limit: number): Promise<InboxRow[]>;
}

type FileData = { conversations: Conversation[]; messages: ChatMessageRow[] };

function blankFile(): FileData {
	return { conversations: [], messages: [] };
}

function sortMessages(messages: ChatMessageRow[]): ChatMessageRow[] {
	return [...messages].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}

export function createMemoryChatStore(seed: FileData = blankFile()): ChatStore {
	const data = seed;
	return {
		async createConversation(conversation, message) {
			data.conversations.push(conversation);
			data.messages.push(message);
		},
		async getConversation(id) {
			return data.conversations.find((row) => row.id === id) ?? null;
		},
		async addMessage(message) {
			data.messages.push(message);
			const conversation = data.conversations.find((row) => row.id === message.conversation_id);
			if (conversation) conversation.last_message_at = message.created_at;
		},
		async listMessages(conversationId, since) {
			return sortMessages(data.messages.filter((row) => row.conversation_id === conversationId)).filter(
				(row) => !since || row.created_at >= since,
			);
		},
		async updateContact(id, name, contact) {
			const conversation = data.conversations.find((row) => row.id === id);
			if (!conversation) return;
			conversation.visitor_name = name;
			conversation.visitor_contact = contact;
		},
		async listRecent(limit) {
			return [...data.conversations]
				.sort((a, b) => {
					const aKey = a.last_message_at || a.created_at;
					const bKey = b.last_message_at || b.created_at;
					return bKey.localeCompare(aKey);
				})
				.slice(0, limit)
				.map((conversation) => {
					const latest = sortMessages(data.messages.filter((row) => row.conversation_id === conversation.id)).at(-1);
					return { ...conversation, preview: latest ? latest.body.slice(0, 120) : null };
				});
		},
	};
}

export function createFileChatStore(filePath: string): ChatStore {
	let chain: Promise<unknown> = Promise.resolve();
	const run = <T>(fn: (data: FileData) => T | Promise<T>): Promise<T> => {
		const next = chain.then(async () => {
			const data = await readStore(filePath);
			const result = await fn(data);
			await writeStore(filePath, data);
			return result;
		});
		chain = next.then(
			() => undefined,
			() => undefined,
		);
		return next;
	};
	return {
		createConversation: (conversation, message) =>
			run((data) => {
				data.conversations.push(conversation);
				data.messages.push(message);
			}),
		getConversation: (id) => run((data) => data.conversations.find((row) => row.id === id) ?? null),
		addMessage: (message) =>
			run((data) => {
				data.messages.push(message);
				const conversation = data.conversations.find((row) => row.id === message.conversation_id);
				if (conversation) conversation.last_message_at = message.created_at;
			}),
		listMessages: (conversationId, since) =>
			run((data) =>
				sortMessages(data.messages.filter((row) => row.conversation_id === conversationId)).filter(
					(row) => !since || row.created_at >= since,
				),
			),
		updateContact: (id, name, contact) =>
			run((data) => {
				const conversation = data.conversations.find((row) => row.id === id);
				if (!conversation) return;
				conversation.visitor_name = name;
				conversation.visitor_contact = contact;
			}),
		listRecent: (limit) =>
			run((data) =>
				[...data.conversations]
					.sort((a, b) => (b.last_message_at || b.created_at).localeCompare(a.last_message_at || a.created_at))
					.slice(0, limit)
					.map((conversation) => {
						const latest = sortMessages(data.messages.filter((row) => row.conversation_id === conversation.id)).at(-1);
						return { ...conversation, preview: latest ? latest.body.slice(0, 120) : null };
					}),
			),
	};
}

async function readStore(filePath: string): Promise<FileData> {
	try {
		const raw = await readFile(filePath, "utf8");
		const parsed = JSON.parse(raw) as FileData;
		return {
			conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
			messages: Array.isArray(parsed.messages) ? parsed.messages : [],
		};
	} catch {
		return blankFile();
	}
}

async function writeStore(filePath: string, data: FileData): Promise<void> {
	await mkdir(path.dirname(filePath), { recursive: true });
	await writeFile(filePath, JSON.stringify(data), "utf8");
}

export function storeKind(env: { VERCEL_ENV?: string; CHAT_STORE?: string } | NodeJS.ProcessEnv): "supabase" | "file" {
	if (env.CHAT_STORE === "supabase") return "supabase";
	if (env.CHAT_STORE === "file") return "file";
	if (env.VERCEL_ENV === "production") return "supabase";
	return "file";
}

let fileSingleton: ChatStore | null = null;

export function defaultChatFilePath(): string {
	return process.env.CHAT_STORE_PATH?.trim() || path.join(tmpdir(), "homefront-chat-store.json");
}

export async function getChatStore(): Promise<ChatStore> {
	if (storeKind(process.env) === "supabase") {
		const mod = await import("@/lib/chatSupabase");
		return mod.supabaseChatStore();
	}
	if (!fileSingleton) fileSingleton = createFileChatStore(defaultChatFilePath());
	return fileSingleton;
}

export function conversationFromAttribution(input: {
	id?: string;
	now: number;
	pageUrl: string | null;
	attribution: ChatAttribution;
	isTest: boolean;
	visitorTokenHash: string;
	adminTokenHash: string;
	name?: string | null;
	contact?: string | null;
}): Conversation {
	const created = new Date(input.now).toISOString();
	return {
		id: input.id ?? randomUUID(),
		created_at: created,
		visitor_name: input.name ?? null,
		visitor_contact: input.contact ?? null,
		page_url: input.pageUrl,
		utm_source: input.attribution.utm_source ?? null,
		utm_medium: input.attribution.utm_medium ?? null,
		utm_campaign: input.attribution.utm_campaign ?? null,
		utm_content: input.attribution.utm_content ?? null,
		utm_term: input.attribution.utm_term ?? null,
		gclid: input.attribution.gclid ?? null,
		gbraid: input.attribution.gbraid ?? null,
		wbraid: input.attribution.wbraid ?? null,
		is_test: input.isTest,
		visitor_token_hash: input.visitorTokenHash,
		admin_token_hash: input.adminTokenHash,
		last_message_at: created,
		status: "open",
	};
}
