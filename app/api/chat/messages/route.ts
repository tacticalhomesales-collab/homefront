import { after } from "next/server";
import { depsFromRequest, listVisitorMessages, postVisitorMessage } from "@/lib/chatHandlers";
import { sharedChatLimiter } from "@/lib/chatRateLimit";
import { getChatStore } from "@/lib/chatStore";

async function deps(req: Request) {
	const store = await getChatStore();
	const built = depsFromRequest(req, store, sharedChatLimiter);
	built.schedule = (task) => {
		after(task);
	};
	return built;
}

export async function GET(req: Request) {
	return listVisitorMessages(req, await deps(req));
}

export async function POST(req: Request) {
	return postVisitorMessage(req, await deps(req));
}
