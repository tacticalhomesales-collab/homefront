import type { Metadata } from "next";
import IncentivePage from "@/components/site/IncentivePage";
import { incentiveBySlug, incentiveMetadata } from "@/lib/incentives";

export const metadata: Metadata = incentiveMetadata("va");

export default function Page() {
  return <IncentivePage incentive={incentiveBySlug("va")!} />;
}
