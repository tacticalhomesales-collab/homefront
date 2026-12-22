/** Open visitor chat and the reply desk. Stays under the per-minute read limit with both sides polling. */
export const CHAT_THREAD_POLL_MS = 2000;

/** Soft contact prompt. At most two appearances per conversation. */

export type PromptMessage = { id: string; sender: string; created_at: string };

/** The visitor's newest message, when no agent line follows it. */
export function unansweredVisitorMessage(messages: PromptMessage[]): PromptMessage | null {
	let latest: PromptMessage | null = null;
	let answered = false;
	for (const message of messages) {
		if (message.sender === "visitor") {
			latest = message;
			answered = false;
		} else if (message.sender === "agent" && latest) {
			answered = true;
		}
	}
	if (!latest || answered) return null;
	return latest;
}

export const CONTACT_PROMPT_WAIT_MS = 2 * 60 * 1000;
export const CLOSE_PROMPT_GUARD_MS = 400;

export type PromptReason = "timeout" | "close";

export type PromptState = {
	shows: number;
	closeIntercepted: boolean;
	contactSaved: boolean;
	visibleReason: PromptReason | null;
	timeoutShownFor: string | null;
};

export function initialPromptState(): PromptState {
	return {
		shows: 0,
		closeIntercepted: false,
		contactSaved: false,
		visibleReason: null,
		timeoutShownFor: null,
	};
}

export function normalizePrompt(value: unknown): PromptState {
	const blank = initialPromptState();
	if (!value || typeof value !== "object") return blank;
	const record = value as Partial<PromptState>;
	const shows = record.shows === 1 || record.shows === 2 ? record.shows : 0;
	const visibleReason = record.visibleReason === "timeout" || record.visibleReason === "close" ? record.visibleReason : null;
	return {
		shows,
		closeIntercepted: record.closeIntercepted === true,
		contactSaved: record.contactSaved === true,
		visibleReason: record.contactSaved === true ? null : visibleReason,
		timeoutShownFor: typeof record.timeoutShownFor === "string" ? record.timeoutShownFor : null,
	};
}

export function onContactSaved(state: PromptState): PromptState {
	return { ...state, contactSaved: true, visibleReason: null };
}

export function onNoThanks(state: PromptState): PromptState {
	return { ...state, visibleReason: null };
}

/** Hide a waiting prompt once an agent has replied. A close prompt stays until they dismiss it. */
export function onAgentReply(state: PromptState): PromptState {
	if (state.visibleReason !== "timeout") return state;
	return { ...state, visibleReason: null };
}

/**
 * Show the prompt when the latest visitor message is still unanswered after 2 minutes.
 * One automatic show per message, and never a third show overall.
 */
export function onTimeout(state: PromptState, input: { messageId: string | null; elapsedMs: number }): PromptState {
	if (state.contactSaved || state.shows >= 2 || state.visibleReason) return state;
	if (!input.messageId || state.timeoutShownFor === input.messageId) return state;
	if (input.elapsedMs < CONTACT_PROMPT_WAIT_MS) return state;
	return {
		...state,
		visibleReason: "timeout",
		shows: state.shows + 1,
		timeoutShownFor: input.messageId,
	};
}

/** First close on a real conversation shows the prompt. The next close leaves. */
export function onCloseTap(state: PromptState, hasConversation: boolean): { state: PromptState; close: boolean } {
	if (!hasConversation || state.contactSaved) {
		return { state: { ...state, visibleReason: null }, close: true };
	}
	if (state.visibleReason) {
		return { state: { ...state, visibleReason: null }, close: true };
	}
	if (state.closeIntercepted || state.shows >= 2) {
		return { state, close: true };
	}
	return {
		state: {
			...state,
			visibleReason: "close",
			shows: state.shows + 1,
			closeIntercepted: true,
		},
		close: false,
	};
}

/** Swallow the second half of a double tap so the prompt stays on screen. */
export function requestClose(
	state: PromptState,
	hasConversation: boolean,
	msSincePromptShown: number | null,
): { state: PromptState; close: boolean } {
	if (state.visibleReason === "close" && msSincePromptShown !== null && msSincePromptShown < CLOSE_PROMPT_GUARD_MS) {
		return { state, close: false };
	}
	return onCloseTap(state, hasConversation);
}
