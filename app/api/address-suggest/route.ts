import { allowAddressSuggest, parseAddressSuggestQuery, resolveAddressSuggestions } from "@/lib/addressSuggest";
import { homeValueClientIp } from "@/lib/homeValue";

export const dynamic = "force-dynamic";

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

async function queryFromRequest(req: Request): Promise<unknown> {
	const url = new URL(req.url);
	if (req.method === "GET") return url.searchParams.get("q");
	const body = (await req.json().catch(() => null)) as { q?: unknown } | null;
	return body?.q ?? url.searchParams.get("q");
}

async function handle(req: Request) {
	const parsed = parseAddressSuggestQuery(await queryFromRequest(req));
	if (!parsed.ok) return json(400, { ok: false, error: parsed.error, suggestions: [] });
	if (!allowAddressSuggest(homeValueClientIp(req))) {
		console.error("[address-suggest] limited");
		return json(200, { ok: true, suggestions: [] });
	}
	const suggestions = await resolveAddressSuggestions(parsed.query, process.env.PROPERTYRADAR_API_KEY);
	return json(200, {
		ok: true,
		suggestions: suggestions.map((item) => ({
			address: item.address,
			radarId: item.radarId,
			criteria: item.criteria,
		})),
	});
}

export async function GET(req: Request) {
	return handle(req);
}

export async function POST(req: Request) {
	return handle(req);
}
