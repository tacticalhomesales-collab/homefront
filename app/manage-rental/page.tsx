import type { Metadata } from "next";
import LeadCapture from "@/components/site/LeadCapture";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Manage my rental | HomeFront Realty Group",
  description: "Local help for rental owners in North San Diego County and Southwest Riverside County.",
  path: "/manage-rental",
});

export default function ManageRentalPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 text-white md:grid-cols-2">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight">Manage my rental</h1>
        <p className="mt-3 text-base leading-relaxed text-white/80">
          Vetted and local. HomeFront talks with owners of rentals in North San Diego County and Southwest Riverside County about leasing, upkeep, and the next tenant.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-white/75">
          We do not manage property outside California. If the house is in another state, we will connect you with a trusted agent where the property is.
        </p>
      </section>
      <LeadCapture source="manage-rental" />
    </main>
  );
}
