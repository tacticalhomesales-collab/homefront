const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export const SHOWING_TIMES = ["Morning", "Afternoon", "Evening"] as const;
export type ShowingTime = (typeof SHOWING_TIMES)[number];

export type ShowingDay = {
	key: string;
	label: string;
};

/** Calendar day in Pacific time, so the chips match on the server and in the browser. */
export function pacificCalendarDate(now = new Date()): Date {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/Los_Angeles",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(now);
	const year = Number(parts.find((part) => part.type === "year")?.value);
	const month = Number(parts.find((part) => part.type === "month")?.value);
	const day = Number(parts.find((part) => part.type === "day")?.value);
	return new Date(year, month - 1, day);
}

export function formatShowingDay(date: Date): string {
	return `${WEEKDAYS[date.getDay()]} ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function upcomingShowingDays(now = new Date(), count = 7): ShowingDay[] {
	const start = pacificCalendarDate(now);
	return Array.from({ length: count }, (_, index) => {
		const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
		return {
			key: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
			label: formatShowingDay(date),
		};
	});
}

/** Value stored on the lead as journey.timing. */
export function showingTiming(day: string | null, time: string | null, justLooking: boolean): string {
	if (justLooking) return "Just looking";
	if (day && time) return `${day}, ${time}`;
	return "";
}
