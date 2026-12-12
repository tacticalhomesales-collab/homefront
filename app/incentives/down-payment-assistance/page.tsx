import type { Metadata } from "next";
import IncentivePage from "@/components/site/IncentivePage";
import { incentiveBySlug, incentiveMetadata } from "@/lib/incentives";

export const metadata: Metadata = incentiveMetadata("down-payment-assistance");

export default function Page() {
  return <IncentivePage incentive={incentiveBySlug("down-payment-assistance")!} />;
}
