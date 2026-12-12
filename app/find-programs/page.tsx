import type { Metadata } from "next";
import { Suspense } from "react";
import Finder from "./Finder";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Find programs you may qualify for | HomeFront",
  description: "Answer five questions and see housing programs you may qualify for in North San Diego County and Southwest Riverside County. Educational only.",
  path: "/find-programs",
});

export default function FindProgramsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 text-white">
      <h1 className="text-3xl font-extrabold tracking-tight">Find programs you may qualify for</h1>
      <p className="mt-3 text-base leading-relaxed text-white/80">
        Five questions. Results appear on this page right away. Each result says you may qualify, links to the official page, and shows when HomeFront last checked it.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-white/70">
        Educational only. This is not a loan offer, and HomeFront does not decide eligibility. Financing, when a program involves a loan, is through a preferred lender or the agency that runs the program. Mortgage services, coming in 2027.
      </p>
      <Suspense fallback={<p className="mt-8 text-sm text-white/70">Loading the questions…</p>}>
        <Finder />
      </Suspense>
    </main>
  );
}
