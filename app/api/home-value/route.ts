import { after } from "next/server";
import {
	allowHomeValueLookup,
	homeValueClientIp,
	homeValueLeadRow,
	homeValueResponse,
	parseHomeValueRequest,
	planHomeValueAlert,
	requestIsHfTest,
	resolveHomeValueEstimate,
	shouldWriteHomeValueLead,
} from "@/lib/homeValue";
import { saveHomeValueAddress } from "@/lib/homeValueStore";
import { scheduleLeadAlert } from "@/lib/leadAlert";

export const dynamic = "force-dynamic";

function json(status: number, payload: unknown) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

export async function POST(req: Request) {
	let body: unknown;
	try {
		body = await req.json();
	} catch {
		return json(400, { ok: false, error: "invalid_body" });
	}

	const parsed = parseHomeValueRequest(body);
	if (!parsed.ok) return json(400, { ok: false, error: parsed.error });
	if (parsed.honeypot) {
		console.error("[home-value] ignored reason=spam_field");
		return json(200, { ok: true });
	}

	if (!allowHomeValueLookup(homeValueClientIp(req))) {
		console.error("[home-value] lookup limited");
		return json(200, homeValueResponse({ address: parsed.address, provider: "none", estimate: null }));
	}

	const hfTest = requestIsHfTest(parsed.attribution, req.url);
	const write = shouldWriteHomeValueLead({
		vercelEnv: process.env.VERCEL_ENV,
		hfDemo: process.env.HF_DEMO,
		hfTest,
	});

	if (write) {
		try {
			const saved = await saveHomeValueAddress(homeValueLeadRow(parsed.address, parsed.attribution));
			if (!saved.ok) console.error("[home-value] address not stored");
		} catch (error) {
			console.error("[home-value] address not stored", error instanceof Error ? error.name : "Error");
		}
	}

	const plan = planHomeValueAlert({
		address: parsed.address,
		attribution: parsed.attribution,
		requestUrl: req.url,
	});
	if (write && plan.status === "queued" && plan.message) {
		scheduleLeadAlert(plan.message, after);
	} else if (write && plan.status === "skipped") {
		console.error("[home-value] alert not sent reason=missing_RESEND_API_KEY");
	} else if (hfTest || plan.status === "suppressed") {
		console.error("[home-value] alert suppressed");
	}

	const resolved = await resolveHomeValueEstimate(
		parsed.address,
		{
			PROPERTYRADAR_API_KEY: process.env.PROPERTYRADAR_API_KEY,
			VERCEL_ENV: process.env.VERCEL_ENV,
		},
		fetch,
		parsed.radarId,
	);
	return json(200, homeValueResponse({ address: parsed.address, ...resolved }));
}
