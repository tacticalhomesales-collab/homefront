/** Official 2027 Camp Pendleton BAH (MHA CA024). DTMO published Dec 10, 2026; effective Jan 1, 2027. */

export const CAMP_PENDLETON_BAH_MHA = "CA024";
export const CAMP_PENDLETON_BAH_ZIP = "92055";
export const CAMP_PENDLETON_BAH_ZIP_COUNT = 21;
export const CAMP_PENDLETON_BAH_EFFECTIVE = "January 1, 2027";
export const CAMP_PENDLETON_BAH_DTMO_PUBLISHED = "December 10, 2026";
export const CAMP_PENDLETON_BAH_SOURCE =
	"DTMO 2027 BAH tables for MHA CA024 (Camp Pendleton), ZIP 92055, covering 21 ZIP codes. Published December 10, 2026. Effective January 1, 2027.";

export type CampPendletonBahRow = {
	grade: string;
	withDependents2027: number;
	withDependents2026: number;
	withoutDependents2027: number;
	withoutDependents2026: number;
};

export const CAMP_PENDLETON_BAH_2027: readonly CampPendletonBahRow[] = [
	{ grade: "E-1 to E-4", withDependents2027: 3564, withDependents2026: 3627, withoutDependents2027: 2730, withoutDependents2026: 2739 },
	{ grade: "E-5", withDependents2027: 3921, withDependents2026: 3963, withoutDependents2027: 3039, withoutDependents2026: 3093 },
	{ grade: "E-6", withDependents2027: 4344, withDependents2026: 4398, withoutDependents2027: 3255, withoutDependents2026: 3324 },
	{ grade: "E-7", withDependents2027: 4437, withDependents2026: 4494, withoutDependents2027: 3582, withoutDependents2026: 3642 },
	{ grade: "E-8", withDependents2027: 4542, withDependents2026: 4596, withoutDependents2027: 4011, withoutDependents2026: 4056 },
	{ grade: "E-9", withDependents2027: 4725, withDependents2026: 4779, withoutDependents2027: 4131, withoutDependents2026: 4182 },
	{ grade: "W-1", withDependents2027: 4362, withDependents2026: 4419, withoutDependents2027: 3447, withoutDependents2026: 3513 },
	{ grade: "W-2", withDependents2027: 4482, withDependents2026: 4536, withoutDependents2027: 4008, withoutDependents2026: 4053 },
	{ grade: "W-3", withDependents2027: 4608, withDependents2026: 4662, withoutDependents2027: 4146, withoutDependents2026: 4197 },
	{ grade: "W-4", withDependents2027: 4767, withDependents2026: 4824, withoutDependents2027: 4359, withoutDependents2026: 4416 },
	{ grade: "W-5", withDependents2027: 4965, withDependents2026: 5019, withoutDependents2027: 4461, withoutDependents2026: 4518 },
	{ grade: "O-1E", withDependents2027: 4455, withDependents2026: 4512, withoutDependents2027: 3918, withoutDependents2026: 3960 },
	{ grade: "O-2E", withDependents2027: 4587, withDependents2026: 4644, withoutDependents2027: 4104, withoutDependents2026: 4152 },
	{ grade: "O-3E", withDependents2027: 4800, withDependents2026: 4854, withoutDependents2027: 4335, withoutDependents2026: 4392 },
	{ grade: "O-1", withDependents2027: 3978, withDependents2026: 4023, withoutDependents2027: 3204, withoutDependents2026: 3285 },
	{ grade: "O-2", withDependents2027: 4341, withDependents2026: 4395, withoutDependents2027: 3804, withoutDependents2026: 3855 },
	{ grade: "O-3", withDependents2027: 4605, withDependents2026: 4659, withoutDependents2027: 4188, withoutDependents2026: 4239 },
	{ grade: "O-4", withDependents2027: 5031, withDependents2026: 5085, withoutDependents2027: 4437, withoutDependents2026: 4494 },
	{ grade: "O-5", withDependents2027: 5340, withDependents2026: 5391, withoutDependents2027: 4491, withoutDependents2026: 4548 },
	{ grade: "O-6", withDependents2027: 5388, withDependents2026: 5439, withoutDependents2027: 4584, withoutDependents2026: 4641 },
	{ grade: "O-7 to O-10", withDependents2027: 5430, withDependents2026: 5484, withoutDependents2027: 4665, withoutDependents2026: 4725 },
];

export function bahChange(current: number, prior: number): number {
	return current - prior;
}

export function formatBahDollars(amount: number): string {
	return `$${amount.toLocaleString("en-US")}`;
}

export function formatBahChange(current: number, prior: number): string {
	const delta = bahChange(current, prior);
	const sign = delta < 0 ? "−" : delta > 0 ? "+" : "";
	return `${sign}$${Math.abs(delta).toLocaleString("en-US")}`;
}

export function campPendletonBahCopy(rows: readonly CampPendletonBahRow[] = CAMP_PENDLETON_BAH_2027): string {
	return [
		CAMP_PENDLETON_BAH_SOURCE,
		...rows.flatMap((row) => [
			row.grade,
			formatBahDollars(row.withDependents2027),
			formatBahChange(row.withDependents2027, row.withDependents2026),
			formatBahDollars(row.withDependents2026),
			formatBahDollars(row.withoutDependents2027),
			formatBahChange(row.withoutDependents2027, row.withoutDependents2026),
			formatBahDollars(row.withoutDependents2026),
		]),
	].join("\n");
}
