import type { Metadata } from "next";
import Link from "next/link";
import ComplianceFooter from "@/app/consultation/ComplianceFooter";
import ConsultationActions from "@/app/consultation/ConsultationActions";
import AreasWeServe from "@/components/AreasWeServe";
import ContactTrackingReady from "@/components/ContactTrackingReady";
import ShowingRequest from "@/components/ShowingRequest";
import { neighborhoodFromSearchParams } from "@/lib/neighborhoodLabel";
import { pageMeta } from "@/lib/pageMeta";

const title = "Temecula Real Estate Agent & Realtor | HomeFront";
const description =
  "Buying or selling a home in Temecula, CA? Work with HomeFront's veteran-led team for local guidance and a no-obligation consultation.";

export const metadata: Metadata = pageMeta({
  title,
  description,
  path: "/real-estate/temecula",
});

const faqs = [
  {
    question: "How do I start working with a local agent in Temecula?",
    answer:
      "Text or call for a no-obligation conversation. Tell the agent whether you are buying or selling, and they will explain what working together looks like before you sign anything.",
  },
  {
    question: "What happens when I buy a home?",
    answer:
      "You look at homes, including Temecula new homes and homes someone already owns, and decide whether to write an offer. If an offer is accepted, inspections and escrow come next, and you close when the contract terms are met. Your agent walks you through each step.",
  },
  {
    question: "What happens when I sell a home?",
    answer:
      "A listing agent helps you prepare the home, set a price from comparable sales, and market the listing. You review the offers that come in and choose whether to accept one.",
  },
  {
    question: "Do I have to decide on the first call?",
    answer:
      "No. A consultation is a conversation about buying or selling. You can ask questions and take time before you decide whether to work with an agent.",
  },
];

export default async function TemeculaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialNeighborhood = neighborhoodFromSearchParams(params);
  return (
    <main className="pb-6 text-white" style={{ maxWidth: 760, margin: "0 auto", padding: "1.25rem 1.25rem 1.5rem", fontFamily: "system-ui", lineHeight: 1.45 }}>
      <ContactTrackingReady />
      <h1 className="text-[1.65rem] font-bold leading-tight">Temecula Real Estate Agent for Buyers and Sellers</h1>
      <p className="mt-2 text-[15px] leading-snug text-white/85">
        HomeFront’s veteran-led team helps buyers and sellers with Temecula real estate. The city is wine country, with Old Town at its center and the commute running along I-15. A local agent can talk through buying or selling with you before you decide on a next step.
      </p>
      <div className="my-4">
        <ShowingRequest key={initialNeighborhood} pagePath="/real-estate/temecula" initialNeighborhood={initialNeighborhood} />
        <ConsultationActions offer="general" />
      </div>
      <h2 className="text-base font-semibold">Buying and selling</h2>
      <ul className="mt-1.5 grid gap-1 text-[15px] leading-snug text-white/85">
        <li><span className="font-semibold text-white">Selling.</span> Prepare the home, set a price, and plan the listing.</li>
        <li><span className="font-semibold text-white">Buying.</span> Compare the home, the location, and the offer terms before you write.</li>
      </ul>
      <p className="mt-4 text-sm">
        <Link href="/consultation" className="font-semibold underline underline-offset-2">Request a no-obligation consultation</Link>
      </p>
      <div className="mt-6 border-t border-white/10">
        <h2 className="pt-3 text-base font-semibold">Questions</h2>
        {faqs.map((item) => (
          <details key={item.question} className="border-b border-white/10 py-2">
            <summary className="cursor-pointer text-[15px] font-semibold leading-snug">{item.question}</summary>
            <p className="mt-1.5 text-[15px] leading-snug text-white/85">{item.answer}</p>
          </details>
        ))}
      </div>
      <AreasWeServe />
      <ComplianceFooter />
    </main>
  );
}
