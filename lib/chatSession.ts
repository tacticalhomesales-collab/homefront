import type { PromptState } from "@/lib/chatPrompt";

export const CHAT_STORAGE_KEY = "hf_chat";

export type ChatSession = {
	conversationId: string;
	visitorToken: string;
	seenAt: string | null;
	prompt: PromptState | null;
};

export function readChatSession(storage: Storage | null = browserStorage()): ChatSession | null {
	if (!storage) return null;
	try {
		const raw = storage.getItem(CHAT_STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Partial<ChatSession>;
		if (typeof parsed.conversationId !== "string" || typeof parsed.visitorToken !== "string") return null;
		return {
			conversationId: parsed.conversationId,
			visitorToken: parsed.visitorToken,
			seenAt: typeof parsed.seenAt === "string" ? parsed.seenAt : null,
			prompt: parsed.prompt ?? null,
		};
	} catch {
		return null;
	}
}

export function clearChatSession(storage: Storage | null = browserStorage()): void {
	if (!storage) return;
	try {
		storage.removeItem(CHAT_STORAGE_KEY);
	} catch {
		// Ignore a blocked store.
	}
}

export function writeChatSession(session: ChatSession, storage: Storage | null = browserStorage()): void {
	if (!storage) return;
	try {
		storage.setItem(CHAT_STORAGE_KEY, JSON.stringify(session));
	} catch {
		// Private mode can block storage. The open panel still works for this view.
	}
}

function browserStorage(): Storage | null {
	try {
		return typeof localStorage === "undefined" ? null : localStorage;
	} catch {
		return null;
	}
}
