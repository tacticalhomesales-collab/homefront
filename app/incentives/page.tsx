import type { Metadata } from "next";
import Link from "next/link";
import { INCENTIVES } from "@/lib/incentives";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Home buyer incentives | HomeFront",
  description: "Educational pages on VA basics, CalVet, first-time buyer programs, down payment assistance, and seller credits.",
  path: "/incentives",
});

export default function IncentivesHubPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 text-white">
      <h1 className="text-3xl font-extrabold tracking-tight">Home buyer incentives</h1>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-white/80">
        Short explainers for buyers in North San Diego County and Southwest Riverside County. You may qualify. These pages do not decide it, and they do not quote loan terms.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {INCENTIVES.map((item) => (
          <li key={item.slug}>
            <Link href={item.path} className="block h-full rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-white/30">
              <h2 className="text-xl font-bold">{item.navLabel}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/75">{item.lede}</p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <Link href="/find-programs" className="inline-flex min-h-12 items-center rounded-xl bg-[#c32948] px-4 font-bold">
          Find programs you may qualify for
        </Link>
      </p>
    </main>
  );
}
