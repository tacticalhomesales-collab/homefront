import { browserVisitId } from "@/lib/funnelEvent";
import { readTestMode } from "@/lib/contactTracking";
import { readHomeValueLeadId, rememberHomeValueSession } from "@/lib/homeValueCaptureClient";
import type { SellerEstimateOutcome, SellerEstimateRecord } from "@/lib/sellerEstimateRecord";

const PATH = "/api/seller-estimate";

export function reportSellerEstimateOutcome(input: {
	address: string;
	outcome: SellerEstimateOutcome;
	low?: number | null;
	mid?: number | null;
	high?: number | null;
	matchedAddress?: string | null;
	leaving?: boolean;
}): void {
	if (typeof window === "undefined") return;
	const address = input.address.trim();
	if (!address) return;
	const now = new Date().toISOString();
	const estimate: SellerEstimateRecord = {
		outcome: input.outcome,
		recorded_at: now,
	};
	if (input.outcome === "shown" && input.low && input.mid && input.high) {
		estimate.low = Math.round(input.low);
		estimate.mid = Math.round(input.mid);
		estimate.high = Math.round(input.high);
		estimate.shown_at = now;
	}
	if (input.matchedAddress?.trim()) estimate.matched_address = input.matchedAddress.trim().slice(0, 200);
	const body = {
		session_id: browserVisitId(),
		capture_session: rememberHomeValueSession(),
		lead_id: readHomeValueLeadId(address),
		address,
		estimate,
		page_url: window.location.href,
		hf_test: readTestMode() ? "1" : undefined,
	};
	const payload = JSON.stringify(body);
	if (input.leaving && typeof navigator.sendBeacon === "function") {
		try {
			navigator.sendBeacon(PATH, new Blob([payload], { type: "text/plain;charset=UTF-8" }));
		} catch {
			// keepalive fetch is the backup.
		}
	}
	void fetch(PATH, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: payload,
		keepalive: true,
	}).catch(() => {});
}
