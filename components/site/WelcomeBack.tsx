"use client";

import Link from "next/link";
import { answersToQuery, matchFinderPrograms } from "@/lib/finder/programs";
import { useSavedFinderAnswers } from "@/lib/finder/storage";

export default function WelcomeBack() {
  const answers = useSavedFinderAnswers();
  if (!answers) return null;
  const count = matchFinderPrograms(answers).length;
  if (count === 0) return null;

  return (
    <aside className="mx-auto mt-2 w-full max-w-3xl px-4">
      <Link href={`/find-programs?${answersToQuery(answers)}`} className="block rounded-2xl border border-amber-300/70 bg-amber-300/10 px-4 py-4 hover:bg-amber-300/15">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Welcome back</p>
        <p className="mt-1 text-lg font-bold">You may qualify for {count} {count === 1 ? "program" : "programs"}.</p>
        <p className="mt-1 text-sm text-white/75">Open the same results. Nothing personal is stored with them.</p>
      </Link>
    </aside>
  );
}
