import type { Metadata } from "next";
import LeadCapture from "@/components/site/LeadCapture";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Contractor Eyes | HomeFront",
  description: "Repair red flags, a fixer-upper explainer, and an inspection checklist from a California contractor who sells real estate.",
  path: "/contractor-eyes",
});

export default function ContractorEyesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 text-white">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Contractor Eyes</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Look at the house the way a contractor would</h1>
      <p className="mt-3 text-base leading-relaxed text-white/80">
        Kienan Wubs holds a California general contractor license and sells real estate with HomeFront Realty Group. These notes flag what to ask about. They are not a bid, and they do not put a figure on the work.
      </p>

      <section id="red-flags" className="mt-8">
        <h2 className="text-2xl font-bold">Repair red flags</h2>
        <ul className="mt-3 grid gap-3 text-sm leading-relaxed text-white/80">
          <li><span className="font-semibold text-white">Roof.</span> Stained sheathing in the attic, missing flashing, or patches that do not match the rest of the roof.</li>
          <li><span className="font-semibold text-white">Electrical.</span> A warm panel, scorched outlets, open junction boxes, or an inspector’s note about aluminum wiring.</li>
          <li><span className="font-semibold text-white">Plumbing.</span> Active leaks, a water heater sitting in a stain, or supply lines the inspector calls out.</li>
          <li><span className="font-semibold text-white">Foundation and structure.</span> Stair-step cracks in masonry, floors that slope, or doors that suddenly stopped latching.</li>
          <li><span className="font-semibold text-white">Permits.</span> A room, garage conversion, or ADU that does not show up in the permit history.</li>
          <li><span className="font-semibold text-white">Septic and well.</span> Wet ground over the leach field, missing septic records, or a well with no recent yield or water-quality report.</li>
        </ul>
      </section>

      <section id="fixer" className="mt-10">
        <h2 className="text-2xl font-bold">What changes a fixer-upper</h2>
        <p className="mt-3 text-sm leading-relaxed text-white/80">
          A fixer is not a discount you can see from the listing photos. Two houses with the same floor plan can need completely different work. What changes the scope:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/80">
          <li>Whether the job is a repair, a remodel, or space that was never permitted.</li>
          <li>Access: a steep lot, an occupied house, or a septic field you cannot drive across.</li>
          <li>Well and septic versus city water and sewer.</li>
          <li>Matching materials that are no longer made.</li>
          <li>Items an inspector, an appraiser, or a VA minimum-property review may flag. The lender and the VA decide what must be repaired. HomeFront does not.</li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-white/80">
          The inspection, the permit file, and written bids from contractors are what describe the work. This page will not guess a number.
        </p>
      </section>

      <section id="checklist" className="mt-10">
        <h2 className="text-2xl font-bold">Inspection checklist</h2>
        <ul className="mt-3 grid gap-2 text-sm text-white/85 sm:grid-cols-2">
          {[
            "Roof, attic, and visible flashing",
            "Crawl space or slab",
            "Electrical panel and a sample of outlets",
            "Plumbing fixtures and the water heater",
            "Heating and cooling",
            "Windows, grading, and where water goes",
            "Sewer or septic, meter or well",
            "Permit history for additions",
            "HOA documents or a Mello-Roos tax bill",
            "Brush clearance and defensible space",
            "Smoke and carbon monoxide alarms",
            "Any room that feels newer than the rest of the house",
          ].map((item) => (
            <li key={item} className="rounded-xl border border-white/10 px-3 py-3">{item}</li>
          ))}
        </ul>
      </section>

      <div className="mt-8">
        <LeadCapture source="contractor-eyes" />
      </div>
    </main>
  );
}
