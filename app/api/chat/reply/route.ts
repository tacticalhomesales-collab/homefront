import { depsFromRequest, listAgentThread, postAgentReply } from "@/lib/chatHandlers";
import { sharedChatLimiter } from "@/lib/chatRateLimit";
import { getChatStore } from "@/lib/chatStore";

async function deps(req: Request) {
	const store = await getChatStore();
	return depsFromRequest(req, store, sharedChatLimiter);
}

export async function GET(req: Request) {
	return listAgentThread(req, await deps(req));
}

export async function POST(req: Request) {
	return postAgentReply(req, await deps(req));
}
