import type { Metadata } from "next";
import Link from "next/link";
import LeadCapture from "@/components/site/LeadCapture";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Military and VA homebuying | HomeFront",
  description: "A Camp Pendleton PCS playbook and VA home loan basics for buyers and sellers in North San Diego County and Southwest Riverside County.",
  path: "/military-va",
});

const steps = [
  {
    title: "Start from your orders",
    body: "The report date drives the housing timeline. A purchase or a sale near Camp Pendleton is usually tighter than a move you chose yourself.",
  },
  {
    title: "Compare the drive, not a rumor",
    body: "Oceanside, Fallbrook, Vista, and Bonsall are the usual off-base comparisons. Temecula and Murrieta are farther inland in Riverside County. Look at the route at the hour you would actually drive it.",
  },
  {
    title: "On-base housing is a base office",
    body: "Housing on Camp Pendleton is run by the base, not by HomeFront. We can help you look off base in California.",
  },
  {
    title: "VA basics, if you are buying",
    body: "You may qualify for a VA-backed home loan. The VA and a preferred lender decide. HomeFront does not make the loan. Read the basics, then talk with a lender while you look at houses.",
  },
  {
    title: "If you are selling before you leave",
    body: "A listing needs a realistic timeline against your detach date. Repairs, photos, and offer review all take days you can count.",
  },
  {
    title: "If the next duty station is outside California",
    body: "HomeFront is licensed in California and does not represent you in another state. We will connect you with a trusted agent where you are headed.",
  },
];

export default function MilitaryPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 text-white">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Military & VA</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">PCS to Camp Pendleton</h1>
      <p className="mt-3 text-base leading-relaxed text-white/80">
        A practical playbook for a move to or from Camp Pendleton. It is educational. It is not a loan offer, and it does not promise on-base housing.
      </p>
      <ol id="pcs" className="mt-6 grid gap-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Step {index + 1}</p>
            <h2 className="mt-1 text-lg font-bold">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80">{step.body}</p>
          </li>
        ))}
      </ol>
      <section id="va" className="mt-10">
        <h2 className="text-2xl font-bold">VA basics</h2>
        <p className="mt-3 text-sm leading-relaxed text-white/80">
          You may qualify to use a VA home loan benefit if your service fits the VA’s rules. Financing is through a preferred lender. HomeFront Realty Group helps with the house. Mortgage services, coming in 2027.
        </p>
        <p className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:gap-4">
          <Link href="/incentives/va" className="font-semibold underline underline-offset-2">VA basics explainer</Link>
          <Link href="/va-homebuying-north-county" className="font-semibold underline underline-offset-2">VA homebuying in North County</Link>
          <Link href="/find-programs" className="font-semibold underline underline-offset-2">Find programs you may qualify for</Link>
        </p>
      </section>
      <div className="mt-8">
        <LeadCapture source="military-va" smsOffer="general" />
      </div>
    </main>
  );
}
