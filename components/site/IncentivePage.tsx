import Link from "next/link";
import LeadCapture from "@/components/site/LeadCapture";
import VideoSlot from "@/components/site/VideoSlot";
import type { Incentive } from "@/lib/incentives";

export default function IncentivePage({ incentive }: { incentive: Incentive }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 text-white">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Home buyer incentives</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{incentive.h1}</h1>
      <p className="mt-3 text-base leading-relaxed text-white/80">{incentive.lede}</p>
      <p className="mt-3 text-sm text-white/70">
        You may qualify. Last verified {incentive.lastVerified}. Educational only. HomeFront does not decide eligibility.
      </p>
      <p className="mt-4">
        <a href={incentive.officialUrl} className="font-semibold underline underline-offset-2" target="_blank" rel="noreferrer">
          {incentive.officialLabel}
        </a>
      </p>
      <VideoSlot title={incentive.h1} />
      {incentive.sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <h2 className="text-xl font-bold">{section.heading}</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/80">{section.body}</p>
        </section>
      ))}
      <h2 className="mt-8 text-xl font-bold">Questions</h2>
      {incentive.faqs.map((item) => (
        <details key={item.question} className="border-b border-white/10 py-3">
          <summary className="cursor-pointer font-semibold">{item.question}</summary>
          <p className="mt-2 text-sm leading-relaxed text-white/80">{item.answer}</p>
        </details>
      ))}
      <p className="mt-6">
        <Link href="/find-programs" className="inline-flex min-h-12 items-center rounded-xl bg-[#c32948] px-4 font-bold">
          Find programs you may qualify for
        </Link>
      </p>
      <div className="mt-8">
        <LeadCapture source={`incentive-${incentive.slug}`} smsOffer="buyer" />
      </div>
    </main>
  );
}
