import type { Metadata } from "next";
import IncentivePage from "@/components/site/IncentivePage";
import { incentiveBySlug, incentiveMetadata } from "@/lib/incentives";

export const metadata: Metadata = incentiveMetadata("first-time-buyer");

export default function Page() {
  return <IncentivePage incentive={incentiveBySlug("first-time-buyer")!} />;
}
