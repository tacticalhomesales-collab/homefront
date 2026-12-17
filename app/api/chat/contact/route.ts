import { depsFromRequest, saveVisitorContact } from "@/lib/chatHandlers";
import { sharedChatLimiter } from "@/lib/chatRateLimit";
import { getChatStore } from "@/lib/chatStore";

export async function POST(req: Request) {
	const store = await getChatStore();
	return saveVisitorContact(req, depsFromRequest(req, store, sharedChatLimiter));
}
