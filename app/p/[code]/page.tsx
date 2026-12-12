import type { Metadata } from "next";
import { Suspense } from "react";
import PartnerLanding from "./PartnerLanding";

export const metadata: Metadata = {
  title: "HomeFront",
  robots: { index: false, follow: false },
};

export default function PartnerCodePage() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#0b0f14]" />}>
      <PartnerLanding />
    </Suspense>
  );
}
