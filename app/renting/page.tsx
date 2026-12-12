import type { Metadata } from "next";
import LeadCapture from "@/components/site/LeadCapture";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Rent a home | HomeFront Realty Group",
  description: "Rental help in North San Diego County and Southwest Riverside County, including a move near Camp Pendleton.",
  path: "/renting",
});

export default function RentingPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 text-white md:grid-cols-2">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight">Rent a home</h1>
        <p className="mt-3 text-base leading-relaxed text-white/80">
          Relocation support and a next step for a rental in our California service area, including households timing a move around Camp Pendleton.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-white/75">
          If the rental you need is outside California, we will connect you with a trusted agent where you are headed. We do not represent you outside the state.
        </p>
      </section>
      <LeadCapture source="renting" />
    </main>
  );
}
