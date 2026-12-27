export const SELLER_ESTIMATE_OUTCOMES = ["shown", "no_value", "error", "left_before_loaded"] as const;
export type SellerEstimateOutcome = (typeof SELLER_ESTIMATE_OUTCOMES)[number];

export type SellerEstimateRecord = {
	outcome: SellerEstimateOutcome;
	low?: number;
	mid?: number;
	high?: number;
	shown_at?: string;
	matched_address?: string;
	recorded_at: string;
};

const ADDRESS_MAX = 200;

export function isSellerEstimateOutcome(value: unknown): value is SellerEstimateOutcome {
	return typeof value === "string" && (SELLER_ESTIMATE_OUTCOMES as readonly string[]).includes(value);
}

export function parseSellerEstimateRecord(input: unknown): SellerEstimateRecord | null {
	if (!input || typeof input !== "object" || Array.isArray(input)) return null;
	const record = input as Record<string, unknown>;
	if (!isSellerEstimateOutcome(record.outcome)) return null;
	const recordedAt = typeof record.recorded_at === "string" && record.recorded_at.trim() ? record.recorded_at.trim() : new Date().toISOString();
	const next: SellerEstimateRecord = { outcome: record.outcome, recorded_at: recordedAt };
	if (record.outcome === "shown") {
		const low = moneyNumber(record.low);
		const mid = moneyNumber(record.mid);
		const high = moneyNumber(record.high);
		if (low == null || mid == null || high == null) return null;
		next.low = low;
		next.mid = mid;
		next.high = high;
		next.shown_at = typeof record.shown_at === "string" && record.shown_at.trim() ? record.shown_at.trim().slice(0, 40) : recordedAt;
	}
	const matched = clipAddress(record.matched_address);
	if (matched) next.matched_address = matched;
	return next;
}

export function formatEstimateAlertMoney(value: number): string {
	if (!Number.isFinite(value) || value <= 0) return "";
	if (value >= 1_000_000) {
		const millions = Math.round((value / 1_000_000) * 100) / 100;
		const text = Number.isInteger(millions) ? String(millions) : millions.toFixed(2).replace(/0$/, "").replace(/\.$/, "");
		return `$${text}M`;
	}
	if (value >= 1000) return `$${Math.round(value / 1000)}K`;
	return `$${Math.round(value)}`;
}

export function sellerEstimateAlertLine(record: SellerEstimateRecord | null | undefined): string | null {
	if (!record) return null;
	if (record.outcome === "shown" && record.low != null && record.mid != null && record.high != null) {
		return `Saw value ${formatEstimateAlertMoney(record.low)}–${formatEstimateAlertMoney(record.high)} (mid ${formatEstimateAlertMoney(record.mid)}), then left`;
	}
	if (record.outcome === "no_value") return "No value shown (no AVM)";
	if (record.outcome === "left_before_loaded") return "Left before the value loaded";
	if (record.outcome === "error") return "Estimate error";
	return null;
}

export function estimateRecordFromFields(fields: Record<string, unknown> | null | undefined): SellerEstimateRecord | null {
	if (!fields) return null;
	return parseSellerEstimateRecord(fields.estimate);
}

export function partialRowIsTestSave(fields: Record<string, unknown> | null | undefined): boolean {
	if (!fields) return false;
	if (fields.hf_test === true || fields.hf_test === "true" || fields.hf_test === "1" || fields.hf_test === 1) return true;
	const env = typeof fields.saved_env === "string" ? fields.saved_env.trim() : "";
	return Boolean(env) && env !== "production";
}

export function normalizeSweepAddress(address: string | null | undefined): string {
	return (address || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function moneyNumber(value: unknown): number | null {
	const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
	if (!Number.isFinite(number) || number <= 0 || number > 100_000_000) return null;
	return Math.round(number);
}

function clipAddress(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const trimmed = value.trim().replace(/\s+/g, " ");
	if (!trimmed) return null;
	return trimmed.length > ADDRESS_MAX ? trimmed.slice(0, ADDRESS_MAX) : trimmed;
}
