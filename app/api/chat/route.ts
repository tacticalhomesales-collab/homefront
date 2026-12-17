import { after } from "next/server";
import { startConversation, depsFromRequest } from "@/lib/chatHandlers";
import { sharedChatLimiter } from "@/lib/chatRateLimit";
import { getChatStore } from "@/lib/chatStore";

export async function POST(req: Request) {
	const store = await getChatStore();
	const deps = depsFromRequest(req, store, sharedChatLimiter);
	deps.schedule = (task) => {
		after(task);
	};
	return startConversation(req, deps);
}
