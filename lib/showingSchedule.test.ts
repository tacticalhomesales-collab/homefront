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

assert.equal(showingTiming({ choice: "Just looking", day: null, time: null }), "Just looking");
assert.equal(showingTiming({ choice: "This week", day: null, time: null }), "This week");
assert.equal(showingTiming({ choice: "This weekend", day: null, time: null }), "This weekend");
assert.equal(showingTiming({ choice: null, day: null, time: null }), "");
assert.equal(showingTiming({ choice: "This week", day: "Sat Dec 12", time: "Morning" }), "Sat Dec 12, Morning");
assert.equal(showingTiming({ choice: null, day: "Sat Dec 12", time: null }), "Sat Dec 12");
assert.equal(showingTiming({ choice: null, day: null, time: "Evening" }), "Evening");

console.log("showingSchedule tests passed");
