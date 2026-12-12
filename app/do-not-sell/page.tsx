import type { Metadata } from "next";
import DoNotSellPanel from "@/components/site/DoNotSellPanel";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = pageMeta({
  title: "Do Not Sell or Share | HomeFront",
  description: "Opt out of sale or share of personal information, and clear program-finder answers saved on this device.",
  path: "/do-not-sell",
});

export default function DoNotSellPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 text-white">
      <h1 className="text-3xl font-extrabold tracking-tight">Do Not Sell or Share</h1>
      <p className="mt-3 text-base leading-relaxed text-white/80">
        HomeFront Realty Group does not sell personal information. If you have accepted cookies, this device may remember the program-finder answers you entered. Those answers are not your name or phone number.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-white/75">
        Use the button to reject that storage and clear any finder answers already saved here. You can still text or call.
      </p>
      <DoNotSellPanel />
    </main>
  );
}
