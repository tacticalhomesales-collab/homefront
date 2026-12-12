import { strict as assert } from "node:assert";
import { formatShowingDay, showingTiming, upcomingShowingDays } from "./showingSchedule";

assert.equal(formatShowingDay(new Date(2026, 11, 12)), "Sat Dec 12");
assert.equal(formatShowingDay(new Date(2026, 11, 13)), "Sun Dec 13");

const days = upcomingShowingDays(new Date("2026-12-12T20:00:00Z"));
assert.equal(days.length, 7);
assert.equal(days[0].label, "Sat Dec 12");
assert.equal(days[1].label, "Sun Dec 13");
assert.equal(days[6].label, "Fri Dec 18");
assert.equal(new Set(days.map((day) => day.key)).size, 7);

assert.equal(showingTiming(null, null, true), "Just looking");
assert.equal(showingTiming("Sat Dec 12", "Morning", false), "Sat Dec 12, Morning");
assert.equal(showingTiming("Sat Dec 12", null, false), "");
assert.equal(showingTiming(null, "Evening", false), "");

console.log("showingSchedule tests passed");
